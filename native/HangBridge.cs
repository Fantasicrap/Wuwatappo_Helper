using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Web.Script.Serialization;

static class HangBridge
{
    // 不在公开发行版内置私人挂机服务地址；仅授权用户通过本机配置或隐藏入口自行填入。
    const string DefaultBaseUrl = "";
    const int HttpTimeoutMs = 3500;
    static readonly object Gate = new object();
    static string configPath = "";
    static BridgeConfig cfg = new BridgeConfig();

    class BridgeConfig
    {
        public bool enabled = false;
        public string baseUrl = DefaultBaseUrl;
        public string sessionProtected = "";
        public bool offlineOnStart = true;
        public bool onlineOnExit = true;
        public string lastAction = "";
        public string lastError = "";
    }

    static JavaScriptSerializer Json()
    {
        return new JavaScriptSerializer { MaxJsonLength = 2000000 };
    }

    internal static void Initialize(string helperData)
    {
        try { ServicePointManager.SecurityProtocol |= (SecurityProtocolType)3072; } catch { }
        lock (Gate)
        {
            configPath = Path.Combine(helperData, "hang-bridge.json");
            cfg = LoadConfig() ?? new BridgeConfig();
            if (string.IsNullOrWhiteSpace(cfg.baseUrl)) cfg.baseUrl = DefaultBaseUrl;
        }
    }

    static BridgeConfig LoadConfig()
    {
        try
        {
            if (!File.Exists(configPath)) return null;
            string raw = File.ReadAllText(configPath, Encoding.UTF8);
            if (string.IsNullOrWhiteSpace(raw)) return null;
            return Json().Deserialize<BridgeConfig>(raw);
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
        string url, cookie;
        lock (Gate)
        {
            if (!cfg.enabled || !cfg.offlineOnStart) return;
            url = (cfg.baseUrl ?? "").Trim().TrimEnd('/');
            cookie = Unprotect(cfg.sessionProtected);
        }
        if (string.IsNullOrEmpty(url) || string.IsNullOrEmpty(cookie)) return;
        SendControl(url, cookie, "offline", "desktop");
    }

    internal static void NotifyDesktopExit()
    {
        string url, cookie;
        lock (Gate)
        {
            if (!cfg.enabled || !cfg.onlineOnExit) return;
            url = (cfg.baseUrl ?? "").Trim().TrimEnd('/');
            cookie = Unprotect(cfg.sessionProtected);
        }
        if (string.IsNullOrEmpty(url) || string.IsNullOrEmpty(cookie)) return;
        SendControl(url, cookie, "online", "desktop");
    }

    internal static string HandleRoute(string method, string route, string rawBody)
    {
        string path = route.Split('?')[0];
        if (method == "GET" && path == "/hang/status")
            return Json().Serialize(BuildStatus());
        if (method == "POST" && path == "/hang/config")
            return Json().Serialize(UpdateConfig(rawBody));
        if (method == "POST" && path == "/hang/bind-code")
            return Json().Serialize(BindWithCode(rawBody));
        if (method == "POST" && path == "/hang/control")
            return Json().Serialize(ManualControl(rawBody));
        if (method == "POST" && path == "/hang/unbind")
            return Json().Serialize(Unbind());
        return "{\"ok\":false,\"error\":\"not_found\"}";
    }

    static object BuildStatus()
    {
        lock (Gate)
        {
            bool bound = !string.IsNullOrEmpty(Unprotect(cfg.sessionProtected));
            bool configured = !string.IsNullOrWhiteSpace(cfg.baseUrl);
            return new
            {
                ok = true,
                unlocked = bound || configured,
                enabled = cfg.enabled,
                bound = bound,
                baseUrl = cfg.baseUrl ?? "",
                offlineOnStart = cfg.offlineOnStart,
                onlineOnExit = cfg.onlineOnExit,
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
        string url = ParseString(map, "baseUrl").TrimEnd('/');
        if (!string.IsNullOrEmpty(url) && !url.StartsWith("http://", StringComparison.OrdinalIgnoreCase) && !url.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            return new { ok = false, error = "挂机服务地址必须以 http:// 或 https:// 开头" };
        lock (Gate)
        {
            if (!string.IsNullOrEmpty(url)) cfg.baseUrl = url;
            if (map.ContainsKey("enabled")) cfg.enabled = ParseBool(map, "enabled", cfg.enabled);
            if (map.ContainsKey("offlineOnStart")) cfg.offlineOnStart = ParseBool(map, "offlineOnStart", cfg.offlineOnStart);
            if (map.ContainsKey("onlineOnExit")) cfg.onlineOnExit = ParseBool(map, "onlineOnExit", cfg.onlineOnExit);
            SaveConfig();
        }
        return BuildStatus();
    }

    static object BindWithCode(string rawBody)
    {
        Dictionary<string, object> map = null;
        try { map = Json().Deserialize<Dictionary<string, object>>(rawBody); } catch { }
        string code = ParseString(map, "code");
        string inputUrl = ParseString(map, "baseUrl").TrimEnd('/');
        if (string.IsNullOrEmpty(code)) return new { ok = false, error = "请输入 6 位 QQ 验证码" };
        string url;
        lock (Gate)
        {
            if (!string.IsNullOrEmpty(inputUrl)) cfg.baseUrl = inputUrl;
            url = (cfg.baseUrl ?? "").Trim().TrimEnd('/');
        }
        if (string.IsNullOrEmpty(url)) return new { ok = false, error = "请先填写挂机服务地址" };
        try
        {
            string setCookie;
            int statusCode;
            string body = PostJson(url + "/api/verify", Json().Serialize(new { code = code }), null, out statusCode, out setCookie);
            Dictionary<string, object> resp = null;
            try { if (!string.IsNullOrEmpty(body)) resp = Json().Deserialize<Dictionary<string, object>>(body); } catch { }
            if (statusCode != 200 || resp == null)
            {
                string err = ParseString(resp, "error");
                return new { ok = false, error = string.IsNullOrEmpty(err) ? ("验证失败（HTTP " + statusCode + "）") : err };
            }
            if (resp.ContainsKey("needsToken") && Equals(resp["needsToken"], true))
                return new { ok = false, error = "该账号尚未在挂机网页绑定 token，请先在挂机网页完成首次绑定" };
            string sessionCookie = ExtractSessionCookie(setCookie);
            if (string.IsNullOrEmpty(sessionCookie))
                return new { ok = false, error = "未获取到挂机会话，请重试" };
            lock (Gate)
            {
                cfg.sessionProtected = Protect(sessionCookie);
                cfg.enabled = true;
                cfg.lastError = "";
                cfg.lastAction = "已绑定挂机联动";
                SaveConfig();
            }
            return BuildStatus();
        }
        catch (Exception ex)
        {
            return new { ok = false, error = "连接挂机服务失败：" + ex.Message };
        }
    }

    static object ManualControl(string rawBody)
    {
        Dictionary<string, object> map = null;
        try { map = Json().Deserialize<Dictionary<string, object>>(rawBody); } catch { }
        string action = ParseString(map, "action").ToLowerInvariant();
        if (action != "online" && action != "offline")
            return new { ok = false, error = "无效操作" };
        string url, cookie;
        lock (Gate)
        {
            url = (cfg.baseUrl ?? DefaultBaseUrl).Trim().TrimEnd('/');
            cookie = Unprotect(cfg.sessionProtected);
        }
        if (string.IsNullOrEmpty(cookie))
            return new { ok = false, error = "尚未绑定挂机联动，请先用 QQ 验证码绑定" };
        string err = SendControl(url, cookie, action, "manual");
        if (!string.IsNullOrEmpty(err)) return new { ok = false, error = err };
        return BuildStatus();
    }

    static object Unbind()
    {
        lock (Gate)
        {
            cfg.enabled = false;
            cfg.sessionProtected = "";
            cfg.lastAction = "已解绑";
            cfg.lastError = "";
            SaveConfig();
        }
        return BuildStatus();
    }

    static string SendControl(string baseUrl, string sessionCookie, string action, string source)
    {
        try
        {
            string setCookie;
            int statusCode;
            string body = PostJson(baseUrl + "/api/control", Json().Serialize(new { action = action, source = source }), sessionCookie, out statusCode, out setCookie);
            lock (Gate)
            {
                if (statusCode == 200)
                {
                    cfg.lastAction = (action == "online" ? "已自动通知挂机上线" : "已自动通知挂机下线") + " (" + DateTime.Now.ToString("HH:mm") + ")";
                    cfg.lastError = "";
                    SaveConfig();
                    return "";
                }
                if (statusCode == 401)
                {
                    cfg.lastError = "挂机会话已过期，请重新用 QQ 验证码绑定";
                    SaveConfig();
                    return cfg.lastError;
                }
                cfg.lastError = "挂机通知失败（HTTP " + statusCode + "）";
                SaveConfig();
                return cfg.lastError;
            }
        }
        catch (Exception ex)
        {
            lock (Gate)
            {
                cfg.lastError = "挂机服务不可达：" + ex.Message;
                SaveConfig();
            }
            return ex.Message;
        }
    }

    static string ExtractSessionCookie(string setCookie)
    {
        if (string.IsNullOrEmpty(setCookie)) return "";
        int idx = setCookie.IndexOf("tappo_session=", StringComparison.OrdinalIgnoreCase);
        if (idx < 0) return "";
        int end = setCookie.IndexOf(';', idx);
        return end > idx ? setCookie.Substring(idx, end - idx).Trim() : setCookie.Substring(idx).Trim();
    }

    static string PostJson(string url, string jsonBody, string cookieHeader, out int statusCode, out string setCookieHeader)
    {
        statusCode = 0;
        setCookieHeader = "";
        HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
        req.Method = "POST";
        req.Timeout = HttpTimeoutMs;
        req.ReadWriteTimeout = HttpTimeoutMs;
        req.ContentType = "application/json; charset=utf-8";
        req.Accept = "application/json";
        req.UserAgent = "WuwatappoHelper-HangBridge/1.0";
        if (!string.IsNullOrEmpty(cookieHeader))
            req.Headers["Cookie"] = cookieHeader;
        byte[] bytes = Encoding.UTF8.GetBytes(jsonBody ?? "{}");
        req.ContentLength = bytes.Length;
        using (Stream s = req.GetRequestStream())
            s.Write(bytes, 0, bytes.Length);
        try
        {
            using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
            {
                statusCode = (int)resp.StatusCode;
                setCookieHeader = resp.Headers["Set-Cookie"] ?? "";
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
                    setCookieHeader = errResp.Headers["Set-Cookie"] ?? "";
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
