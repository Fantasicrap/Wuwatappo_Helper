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
        public bool notifyOnChest = true;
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
            LoadGuest(helperData);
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
            if (guestName != "" || !cfg.enabled || !cfg.notifyOnStart) return;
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
            if (guestName != "" || !cfg.enabled || !cfg.notifyOnExit) return;
            url = Unprotect(cfg.webhookUrlProtected);
            region = currentRegion;
        }
        if (string.IsNullOrEmpty(url)) return;
        SendEvent(url, "exit", "online", region, "Wuwatappo Helper 已退出", "桌面端已退出（" + region + "）。");
    }

    internal static string HandleRoute(string method, string route, string rawBody)
    {
        string path = route.Split('?')[0];
        if (path == "/hang/guest") return method == "GET" ? Json().Serialize(new { name = guestName }) : Json().Serialize(PollGuest(rawBody));
        if (method == "GET" && path == "/hang/status")
            return Json().Serialize(BuildStatus());
        if (method == "POST" && path == "/hang/device")
            return Json().Serialize(SelectDevice(rawBody));
        if (method == "POST" && path == "/hang/config")
            return Json().Serialize(UpdateConfig(rawBody));
        if (method == "POST" && (path == "/hang/test" || path == "/hang/control"))
            return Json().Serialize(TriggerManualOrTest(rawBody));
        if (method == "POST" && path == "/hang/chest")
            return Json().Serialize(NotifyChestOpened(rawBody));
        if (method == "POST" && (path == "/hang/clear" || path == "/hang/unbind"))
            return Json().Serialize(ClearWebhook());
        return "{\"ok\":false,\"error\":\"not_found\"}";
    }

    // Only use the user's saved HTTPS TappoHang hook. Never forward the request body verbatim.
    static object SelectDevice(string rawBody)
    {
        try
        {
            string url;
            lock (Gate)
            {
                if (currentRegion != "cn") return new { ok = false, error = "仅支持国服" };
                url = Unprotect(cfg.webhookUrlProtected);
            }
            Uri uri;
            if (!Uri.TryCreate(url, UriKind.Absolute, out uri) || uri.Scheme != "https" ||
                uri.UserInfo != "" || uri.Fragment != "" || uri.Query != "" ||
                !System.Text.RegularExpressions.Regex.IsMatch(uri.AbsolutePath, @"/api/hook/[a-zA-Z0-9_-]{16,128}/?$"))
                return new { ok = false, error = "请先保存 HTTPS 的 TappoHang 专属 Webhook 链接。" };
            var map = Json().Deserialize<Dictionary<string, object>>(rawBody);
            string choice = ParseString(map, "choice"), salt = ParseString(map, "salt"),
                owner = ParseString(map, "owner"), desktop = ParseString(map, "desktop");
            if ((choice != "check" && choice != "cloud" && choice != "local") ||
                !System.Text.RegularExpressions.Regex.IsMatch(salt, "^[a-f0-9]{32}$") ||
                !System.Text.RegularExpressions.Regex.IsMatch(owner, "^[a-f0-9]{64}$") ||
                (desktop != "" && !System.Text.RegularExpressions.Regex.IsMatch(desktop, "^[a-f0-9]{64}$")))
                return new { ok = false, error = "设备信息无效" };
            int code;
            var body = new { @event = "helper-device", choice, salt, owner, desktop };
            string text = PostJson(url, Json().Serialize(body), out code, true);
            if (code != 200) return new { ok = false, error = "请检查绑定账号、专属链接和服务端版本。" };
            var response = Json().Deserialize<Dictionary<string, object>>(text);
            string name = ParseString(response, "name"), mode = ParseString(response, "mode");
            if (mode == "token" && name == "") return new { ok = choice != "cloud" && ParseBool(response, "ok", false), name, mode };
            if (!System.Text.RegularExpressions.Regex.IsMatch(name, "^Tappo-[0-9]{5,16}$") ||
                (mode != "shared" && mode != "separate" && mode != "unknown"))
                return new { ok = false, error = "请升级 TappoHang 服务端。" };
            string proof = ParseString(response, "proof");
            if (!System.Text.RegularExpressions.Regex.IsMatch(proof,"^[0-9a-f]{64}$")) proof="";
            return new { ok = ParseBool(response, "ok", false), name, mode, proof };
        }
        catch { return new { ok = false, error = "设备请求未确认，请在挂机网页查看状态。" }; }
    }

    static string guestName = "", guestUrl = "", guestKey = "";
    static readonly string guestInstance = Guid.NewGuid().ToString("N");
    static void LoadGuest(string dir)
    {
        guestName = guestUrl = guestKey = "";
        if (currentRegion != "cn") return;
        string file = Path.Combine(dir, "tappohang-vm.dpapi");
        if (!File.Exists(file)) return;
        var map = Json().Deserialize<Dictionary<string,object>>(Unprotect(File.ReadAllText(file).Trim()));
        string name = ParseString(map, "name"), endpoint = ParseString(map, "endpoint"), key = ParseString(map, "key");
        Uri uri;
        if (!System.Text.RegularExpressions.Regex.IsMatch(name, "^Tappo-[0-9]{5,9}$") ||
            !String.Equals(name, Environment.MachineName, StringComparison.OrdinalIgnoreCase) ||
            !System.Text.RegularExpressions.Regex.IsMatch(key, "^[a-zA-Z0-9_-]{32}$") ||
            !Uri.TryCreate(endpoint, UriKind.Absolute, out uri) || uri.Scheme != "https" ||
            uri.UserInfo != "" || uri.Query != "" || uri.Fragment != "" ||
            !uri.AbsolutePath.EndsWith("/api/vm/poll",StringComparison.Ordinal))
            throw new InvalidOperationException("虚拟机配对与当前 Windows 环境不符，请检查配置。");
        guestName = name; guestUrl = endpoint; guestKey = key;
    }

    static object PollGuest(string raw)
    {
        if (guestName == "") return new { ok = false };
        try
        {
            var map = Json().Deserialize<Dictionary<string,object>>(raw);
            string state = ParseString(map,"state"), ack = ParseString(map,"ack"),
                owner = ParseString(map,"owner"), device = ParseString(map,"device");
            if (!System.Text.RegularExpressions.Regex.IsMatch(state,"^(online|offline|error|signed-out)$") ||
                !System.Text.RegularExpressions.Regex.IsMatch(ack,"^[a-zA-Z0-9_-]{0,48}$") ||
                !System.Text.RegularExpressions.Regex.IsMatch(owner,"^([0-9a-f]{64})?$") ||
                !System.Text.RegularExpressions.Regex.IsMatch(device,"^([0-9a-f]{64})?$")) return new {ok=false};
            var data = new { name=guestName, key=guestKey, agent=guestInstance, state, ack, owner, device };
            int status;
            string json = PostJson(guestUrl,Json().Serialize(data),out status,true,4500);
            if (status != 200) return new {ok=false};
            var result=Json().Deserialize<Dictionary<string,object>>(json);
            string revision=ParseString(result,"revision"), desired=ParseString(result,"desired");
            if ((desired!="online" && desired!="offline") ||
                !System.Text.RegularExpressions.Regex.IsMatch(revision,"^[a-zA-Z0-9_-]{32,48}$")) return new {ok=false};
            return new {ok=true,revision,desired};
        }
        catch { return new {ok=false}; }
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
                notifyOnChest = cfg.notifyOnChest,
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
            if (map.ContainsKey("notifyOnChest")) cfg.notifyOnChest = ParseBool(map, "notifyOnChest", cfg.notifyOnChest);
            SaveConfig();
        }
        return BuildStatus();
    }

    static bool IsDirectServerChan(string url)
    {
        if (string.IsNullOrEmpty(url)) return false;
        return url.IndexOf("sctapi.ftqq.com", StringComparison.OrdinalIgnoreCase) >= 0
            || url.IndexOf("sc.ftqq.com", StringComparison.OrdinalIgnoreCase) >= 0;
    }

    static object NotifyChestOpened(string rawBody)
    {
        string url, region;
        lock (Gate)
        {
            if (guestName != "" || !cfg.enabled || !cfg.notifyOnChest) return new { ok = true, skipped = true };
            url = Unprotect(cfg.webhookUrlProtected);
            region = currentRegion;
        }
        if (string.IsNullOrEmpty(url)) return new { ok = true, skipped = true };
        Dictionary<string, object> map = null;
        try { map = Json().Deserialize<Dictionary<string, object>>(rawBody); } catch { }
        if (map == null) return new { ok = false, error = "invalid_payload" };

        long assetId = 0;
        if (map.ContainsKey("assetId") && map["assetId"] != null) long.TryParse(map["assetId"].ToString(), out assetId);
        if (assetId <= 0) return new { ok = false, error = "invalid_asset_id" };

        string rarity = ParseString(map, "rarity").ToLowerInvariant();
        if (string.IsNullOrEmpty(rarity)) rarity = "common";
        // 若用户直连官方 ServerChan，仅在出金/出紫时推送避免微信刷屏；自定义 Webhook（如云挂机/Bot）则全量上报。
        if (IsDirectServerChan(url) && rarity != "epic" && rarity != "rare")
            return new { ok = true, skipped = true };

        string id = ParseString(map, "id");
        string place = ParseString(map, "place").ToLowerInvariant();
        if (place == "chest_right" || place == "right") place = "right"; else place = "left";
        string assetName = ParseString(map, "assetName");
        string assetType = ParseString(map, "assetType");
        long ts = 0;
        if (map.ContainsKey("tsMs") && map["tsMs"] != null) long.TryParse(map["tsMs"].ToString(), out ts);
        if (ts <= 0) ts = (long)(DateTime.UtcNow - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds;
        string itemRegion = ParseString(map, "region");
        if (!string.IsNullOrEmpty(itemRegion)) region = itemRegion;

        string rarityLabel = rarity == "epic" ? "史诗(金)" : (rarity == "rare" ? "稀有(紫)" : (rarity == "uncommon" ? "优良(蓝)" : "普通(绿)"));
        string sideLabel = place == "right" ? "右侧" : "左侧";
        string title = rarity == "epic" ? "Wuwatappo Helper 开箱出金！"
            : (rarity == "rare" ? "Wuwatappo Helper 开箱出紫！" : "Wuwatappo Helper 开箱记录");
        string desp = sideLabel + "宝箱获得【" + rarityLabel + "】" + (string.IsNullOrEmpty(assetName) ? ("物资 #" + assetId) : assetName) + "（" + region + "）";

        System.Threading.ThreadPool.QueueUserWorkItem(_ =>
        {
            try
            {
                string targetUrl = url.Replace("{event}", "chest");
                string payload = Json().Serialize(new
                {
                    @event = "chest",
                    action = "chest",
                    id = id,
                    source = "desktop",
                    client = "WuwatappoHelper",
                    region = region,
                    ts = ts,
                    place = place,
                    assetId = assetId,
                    assetName = assetName,
                    assetType = assetType,
                    rarity = rarity,
                    title = title,
                    desp = desp
                });
                int statusCode;
                PostJson(targetUrl, payload, out statusCode);
                if (statusCode >= 200 && statusCode < 300)
                {
                    lock (Gate)
                    {
                        cfg.lastAction = "已推送开箱记录 (HTTP " + statusCode + ", " + DateTime.Now.ToString("HH:mm") + ")";
                        cfg.lastError = "";
                        SaveConfig();
                    }
                }
            }
            catch { }
        });
        return new { ok = true, queued = true };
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

    static string PostJson(string url, string jsonBody, out int statusCode, bool device = false, int timeout = 23500)
    {
        statusCode = 0;
        HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
        req.Method = "POST";
        if (device) req.AllowAutoRedirect = false;
        req.Timeout = device ? timeout : HttpTimeoutMs;
        req.ReadWriteTimeout = req.Timeout;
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
