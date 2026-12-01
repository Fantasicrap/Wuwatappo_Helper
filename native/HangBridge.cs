using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Web.Script.Serialization;

static class HangBridge
{
    const int HttpTimeoutMs = 3500;
    static readonly object Gate = new object();
    static string configPath = "";
    static string currentRegion = "cn";
    static WebhookConfig cfg = new WebhookConfig();

    class WebhookConfig
    {
        public bool enabled = false;
        public string webhookUrlProtected = "";
        public bool notifyOnStart = true;
        public bool notifyOnExit = true;
        public string lastAction = "";
        public string lastError = "";
    }

    static JavaScriptSerializer Json()
    {
        return new JavaScriptSerializer { MaxJsonLength = 2000000 };
    }

    internal static void Initialize(string helperData, bool isGlobal = false)
    {
        try { ServicePointManager.SecurityProtocol |= (SecurityProtocolType)3072; } catch { }
        lock (Gate)
        {
            currentRegion = isGlobal ? "global" : "cn";
            configPath = Path.Combine(helperData, "lifecycle-webhook.json");
            cfg = LoadConfig() ?? new WebhookConfig();
        }
    }

    static WebhookConfig LoadConfig()
    {
        try
        {
            if (!File.Exists(configPath)) return null;
            string raw = File.ReadAllText(configPath, Encoding.UTF8);
            if (string.IsNullOrWhiteSpace(raw)) return null;
            return Json().Deserialize<WebhookConfig>(raw);
        }
        catch { return null; }
    }

    static void SaveConfig()
    {
        try
        {
            if (string.IsNullOrEmpty(configPath)) return;
            Directory.CreateDirectory(Path.GetDirectoryName(configPath));
            string tmp = configPath + ".tmp";
            File.WriteAllText(tmp, Json().Serialize(cfg), new UTF8Encoding(false));
            if (File.Exists(configPath)) File.Replace(tmp, configPath, null);
            else File.Move(tmp, configPath);
        }
        catch { }
    }

    static string Protect(string plain)
    {
        if (string.IsNullOrEmpty(plain)) return "";
        try
        {
            byte[] raw = Encoding.UTF8.GetBytes(plain);
            byte[] enc = ProtectedData.Protect(raw, null, DataProtectionScope.CurrentUser);
            return Convert.ToBase64String(enc);
        }
        catch { return ""; }
    }

    static string Unprotect(string protectedText)
    {
        if (string.IsNullOrEmpty(protectedText)) return "";
        try
        {
            byte[] enc = Convert.FromBase64String(protectedText);
            byte[] raw = ProtectedData.Unprotect(enc, null, DataProtectionScope.CurrentUser);
            return Encoding.UTF8.GetString(raw);
        }
        catch { return ""; }
    }

    static string MaskUrl(string url)
    {
        if (string.IsNullOrWhiteSpace(url)) return "";
        try
        {
            Uri u = new Uri(url);
            string path = u.AbsolutePath ?? "";
            if (path.Length > 18) path = path.Substring(0, 10) + "..." + path.Substring(path.Length - 4);
            return u.Scheme + "://" + u.Authority + path;
        }
        catch
        {
            return url.Length > 24 ? (url.Substring(0, 16) + "..." + url.Substring(url.Length - 4)) : url;
        }
    }

    static string ParseString(Dictionary<string, object> map, string key)
    {
        object v;
        if (map == null || !map.TryGetValue(key, out v) || v == null) return "";
        return v.ToString().Trim();
    }

    static bool ParseBool(Dictionary<string, object> map, string key, bool fallback)
    {
        object v;
        if (map == null || !map.TryGetValue(key, out v) || v == null) return fallback;
        if (v is bool) return (bool)v;
        bool b;
        return bool.TryParse(v.ToString(), out b) ? b : fallback;
    }

    internal static void NotifyDesktopStart()
    {
        string url, region;
        lock (Gate)
        {
            if (!cfg.enabled || !cfg.notifyOnStart) return;
            url = Unprotect(cfg.webhookUrlProtected);
            region = currentRegion;
        }
        if (string.IsNullOrEmpty(url)) return;
        SendEvent(url, "start", "offline", region, "Wuwatappo Helper 已启动", "桌面端已启动（" + region + "）。");
    }

    internal static void NotifyDesktopExit()
    {
        string url, region;
        lock (Gate)
        {
            if (!cfg.enabled || !cfg.notifyOnExit) return;
            url = Unprotect(cfg.webhookUrlProtected);
            region = currentRegion;
        }
        if (string.IsNullOrEmpty(url)) return;
        SendEvent(url, "exit", "online", region, "Wuwatappo Helper 已退出", "桌面端已退出（" + region + "）。");
    }

    internal static string HandleRoute(string method, string route, string rawBody)
    {
        string path = route.Split('?')[0];
        if (method == "GET" && path == "/hang/status")
            return Json().Serialize(BuildStatus());
        if (method == "POST" && path == "/hang/config")
            return Json().Serialize(UpdateConfig(rawBody));
        if (method == "POST" && (path == "/hang/test" || path == "/hang/control"))
            return Json().Serialize(TriggerManualOrTest(rawBody));
        if (method == "POST" && (path == "/hang/clear" || path == "/hang/unbind"))
            return Json().Serialize(ClearWebhook());
        return "{\"ok\":false,\"error\":\"not_found\"}";
    }

    static object BuildStatus()
    {
        lock (Gate)
        {
            string url = Unprotect(cfg.webhookUrlProtected);
            bool configured = !string.IsNullOrEmpty(url);
            return new
            {
                ok = true,
                configured = configured,
                maskedUrl = MaskUrl(url),
                enabled = cfg.enabled && configured,
                notifyOnStart = cfg.notifyOnStart,
                notifyOnExit = cfg.notifyOnExit,
                region = currentRegion,
                lastAction = cfg.lastAction ?? "",
                lastError = cfg.lastError ?? ""
            };
        }
    }

    static object UpdateConfig(string rawBody)
    {
        Dictionary<string, object> map = null;
        try { map = Json().Deserialize<Dictionary<string, object>>(rawBody); } catch { }
        if (map == null) return new { ok = false, error = "invalid_payload" };
        bool hasUrlField = map.ContainsKey("webhookUrl");
        string url = hasUrlField ? ParseString(map, "webhookUrl") : "";
        if (hasUrlField && !string.IsNullOrEmpty(url))
        {
            if (!url.StartsWith("http://", StringComparison.OrdinalIgnoreCase) &&
                !url.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
                return new { ok = false, error = "推送地址必须以 http:// 或 https:// 开头" };
            Uri parsed;
            if (!Uri.TryCreate(url.Replace("{event}", "ping"), UriKind.Absolute, out parsed))
                return new { ok = false, error = "推送地址格式无效" };
        }
        lock (Gate)
        {
            if (hasUrlField)
            {
                cfg.webhookUrlProtected = string.IsNullOrEmpty(url) ? "" : Protect(url);
                if (!string.IsNullOrEmpty(url) && !map.ContainsKey("enabled"))
                    cfg.enabled = true;
                if (string.IsNullOrEmpty(url))
                    cfg.enabled = false;
                cfg.lastError = "";
                cfg.lastAction = string.IsNullOrEmpty(url) ? "已清除推送地址" : ("已保存推送地址 (" + DateTime.Now.ToString("HH:mm") + ")");
            }
            if (map.ContainsKey("enabled")) cfg.enabled = ParseBool(map, "enabled", cfg.enabled);
            if (map.ContainsKey("notifyOnStart")) cfg.notifyOnStart = ParseBool(map, "notifyOnStart", cfg.notifyOnStart);
            if (map.ContainsKey("notifyOnExit")) cfg.notifyOnExit = ParseBool(map, "notifyOnExit", cfg.notifyOnExit);
            SaveConfig();
        }
        return BuildStatus();
    }

    static object TriggerManualOrTest(string rawBody)
    {
        Dictionary<string, object> map = null;
        try { map = Json().Deserialize<Dictionary<string, object>>(rawBody); } catch { }
        string ev = ParseString(map, "event").ToLowerInvariant();
        if (string.IsNullOrEmpty(ev)) ev = "ping";
        string url, region;
        lock (Gate)
        {
            url = Unprotect(cfg.webhookUrlProtected);
            region = currentRegion;
        }
        if (string.IsNullOrEmpty(url))
            return new { ok = false, error = "请先填写并保存 Webhook 推送地址" };

        string action = ev == "start" ? "offline" : (ev == "exit" ? "online" : "ping");
        string title = ev == "start" ? "Wuwatappo Helper 已启动"
            : (ev == "exit" ? "Wuwatappo Helper 已退出" : "Wuwatappo Helper 推送测试");
        string desp = ev == "start" ? ("手动触发启动推送（" + region + "）。")
            : (ev == "exit" ? ("手动触发退出推送（" + region + "）。") : ("这是一条来自 Wuwatappo Helper（" + region + "）的连通性测试推送。"));

        string err = SendEvent(url, ev, action, region, title, desp);
        if (!string.IsNullOrEmpty(err)) return new { ok = false, error = err };
        return BuildStatus();
    }

    static object ClearWebhook()
    {
        lock (Gate)
        {
            cfg.enabled = false;
            cfg.webhookUrlProtected = "";
            cfg.lastAction = "已清除推送地址";
            cfg.lastError = "";
            SaveConfig();
        }
        return BuildStatus();
    }

    static string SendEvent(string rawUrl, string eventName, string action, string region, string title, string desp)
    {
        try
        {
            string targetUrl = rawUrl.Replace("{event}", Uri.EscapeDataString(eventName));
            long ts = (long)(DateTime.UtcNow - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds;
            string payload = Json().Serialize(new
            {
                @event = eventName,
                action = action,
                source = "desktop",
                client = "WuwatappoHelper",
                region = region,
                ts = ts,
                title = title,
                desp = desp
            });
            int statusCode;
            PostJson(targetUrl, payload, out statusCode);
            lock (Gate)
            {
                if (statusCode >= 200 && statusCode < 300)
                {
                    string label = eventName == "start" ? "已发送启动推送"
                        : (eventName == "exit" ? "已发送退出推送" : "测试推送成功");
                    cfg.lastAction = label + " (HTTP " + statusCode + ", " + DateTime.Now.ToString("HH:mm") + ")";
                    cfg.lastError = "";
                    SaveConfig();
                    return "";
                }
                cfg.lastError = "推送失败（HTTP " + statusCode + "）";
                SaveConfig();
                return cfg.lastError;
            }
        }
        catch (Exception ex)
        {
            lock (Gate)
            {
                cfg.lastError = "推送不可达：" + ex.Message;
                SaveConfig();
            }
            return ex.Message;
        }
    }

    static string PostJson(string url, string jsonBody, out int statusCode)
    {
        statusCode = 0;
        HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
        req.Method = "POST";
        req.Timeout = HttpTimeoutMs;
        req.ReadWriteTimeout = HttpTimeoutMs;
        req.ContentType = "application/json; charset=utf-8";
        req.Accept = "application/json";
        req.UserAgent = "WuwatappoHelper-Webhook/1.0";
        byte[] bytes = Encoding.UTF8.GetBytes(jsonBody ?? "{}");
        req.ContentLength = bytes.Length;
        using (Stream s = req.GetRequestStream())
            s.Write(bytes, 0, bytes.Length);
        try
        {
            using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
            {
                statusCode = (int)resp.StatusCode;
                using (StreamReader reader = new StreamReader(resp.GetResponseStream(), Encoding.UTF8))
                    return reader.ReadToEnd();
            }
        }
        catch (WebException ex)
        {
            HttpWebResponse errResp = ex.Response as HttpWebResponse;
            if (errResp != null)
            {
                using (errResp)
                {
                    statusCode = (int)errResp.StatusCode;
                    try
                    {
                        using (StreamReader reader = new StreamReader(errResp.GetResponseStream(), Encoding.UTF8))
                            return reader.ReadToEnd();
                    }
                    catch { return ""; }
                }
            }
            throw;
        }
    }
}
