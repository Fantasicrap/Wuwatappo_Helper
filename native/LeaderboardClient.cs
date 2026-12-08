using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

static class LeaderboardClient
{
    const string DefaultApiUrl = "https://p.danieluu.top:39000/tappo/api/leaderboard";
    const int MaxLedgerEvents = 10000;
    const long AutoSyncIntervalMs = 30 * 60 * 1000;
    const long ManualSyncThrottleMs = 60 * 1000;
    const long ConfigCacheMs = 10 * 60 * 1000;
    const int MaxAcceptedPerDay = 20;
    const int HttpTimeoutMs = 10000;

    static readonly object Gate = new object();
    static string dataDir = "";
    static string configPath = "";
    static string statePath = "";
    static string ledgerPath = "";
    static string clientVersion = "1.0.6.4";

    static ConfigData cfg = new ConfigData();
    static StateData state = new StateData();
    static LedgerData ledger = new LedgerData();
    static IdentityInfo currentIdentity = new IdentityInfo();
    static CollectionInfo currentCollection = new CollectionInfo();
    static List<long> pendingCollectionIds = null;
    static readonly Dictionary<string, RemoteConfigCache> remoteConfigs = new Dictionary<string, RemoteConfigCache>(StringComparer.OrdinalIgnoreCase);
    static int syncInFlight = 0;

    class ConfigData
    {
        public string apiUrl = DefaultApiUrl;
        public Dictionary<string, string> consents = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
    }

    class AccountState
    {
        public string token = "";
        public long lastSyncMs = 0;
        public long lastAttemptMs = 0;
        public long nextSyncAfterMs = 0;
        public string acceptedDay = "";
        public int acceptedCount = 0;
        public string risk = "";
        public string riskReason = "";
        public bool hidden = false;
        public string lastError = "";
        public List<long> collectionAssetIds = null;
        public Dictionary<string, object> self = null;
    }

    class BoardCache
    {
        public string etag = "";
        public long fetchedAtMs = 0;
        public string payload = "";
    }

    class StateData
    {
        public Dictionary<string, AccountState> accounts = new Dictionary<string, AccountState>(StringComparer.OrdinalIgnoreCase);
        public Dictionary<string, BoardCache> boards = new Dictionary<string, BoardCache>(StringComparer.OrdinalIgnoreCase);
    }

    class ChestEvent
    {
        public string id = "";
        public long tsMs = 0;
        public string source = "chest_left";
        public long assetId = 0;
        public string type = "";
        public string rarity = "common";
        public long clickConsume = 1000;
    }

    class LedgerData
    {
        public Dictionary<string, List<ChestEvent>> accounts = new Dictionary<string, List<ChestEvent>>(StringComparer.OrdinalIgnoreCase);
    }

    class IdentityInfo
    {
        public string region = "cn";
        public long tappoUserId = 0;
        public long gameUid = 0;
        public string nickname = "";
        public long totalClickConsume = 0;
    }

    class CollectionInfo
    {
        public string key = "";
        public List<long> assetIds = new List<long>();
        public string catalogVersion = "";
    }

    class RemoteConfigCache
    {
        public long fetchedAtMs = 0;
        public bool enabled = true;
        public string seasonId = "";
        public long seasonResetAtMs = 0;
        public double luckPriorMean = 3.0;
        public int minChests = 20;
    }

    static JavaScriptSerializer Json()
    {
        return new JavaScriptSerializer { MaxJsonLength = 8000000 };
    }

    static long NowMs()
    {
        return (long)(DateTime.UtcNow - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds;
    }

    static string UtcDayKey()
    {
        return DateTime.UtcNow.ToString("yyyy-MM-dd");
    }

    static string LocalSeasonId()
    {
        return DateTime.Now.ToString("yyyy-MM");
    }

    static long LocalSeasonStartMs()
    {
        DateTime now = DateTime.Now;
        DateTime start = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Local).ToUniversalTime();
        return (long)(start - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds;
    }

    static string IdentityKey(IdentityInfo id)
    {
        if (id == null || id.tappoUserId <= 0 || id.gameUid <= 0) return "";
        string region = id.region == "global" ? "global" : "cn";
        return region + ":" + id.tappoUserId + ":" + id.gameUid;
    }

    static string MaskUid(long uid)
    {
        if (uid <= 0) return "";
        string s = uid.ToString();
        if (s.Length <= 4) return new string('*', s.Length);
        int keep = Math.Min(3, s.Length - 2);
        int stars = Math.Max(2, s.Length - keep - 2);
        return s.Substring(0, keep) + new string('*', stars) + s.Substring(s.Length - 2);
    }

    static int RarityWeight(string rarity)
    {
        string r = (rarity ?? "").Trim().ToLowerInvariant();
        if (r == "epic") return 30;
        if (r == "rare") return 10;
        if (r == "uncommon") return 3;
        return 1;
    }

    internal static void Initialize(string helperData, string version)
    {
        try { ServicePointManager.SecurityProtocol |= (SecurityProtocolType)3072; } catch { }
        lock (Gate)
        {
            clientVersion = string.IsNullOrEmpty(version) ? "1.0.5.6" : version;
            dataDir = Path.Combine(helperData, "leaderboard");
            configPath = Path.Combine(dataDir, "config.json");
            statePath = Path.Combine(dataDir, "state.json");
            ledgerPath = Path.Combine(dataDir, "ledger.json");
            Directory.CreateDirectory(dataDir);
            cfg = LoadJson<ConfigData>(configPath) ?? new ConfigData();
            if (cfg.consents == null) cfg.consents = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            if (string.IsNullOrEmpty(cfg.apiUrl)) cfg.apiUrl = DefaultApiUrl;
            state = LoadJson<StateData>(statePath) ?? new StateData();
            if (state.accounts == null) state.accounts = new Dictionary<string, AccountState>(StringComparer.OrdinalIgnoreCase);
            if (state.boards == null) state.boards = new Dictionary<string, BoardCache>(StringComparer.OrdinalIgnoreCase);
            ledger = LoadJson<LedgerData>(ledgerPath) ?? new LedgerData();
            if (ledger.accounts == null) ledger.accounts = new Dictionary<string, List<ChestEvent>>(StringComparer.OrdinalIgnoreCase);
            PruneStaleLedgerEvents();
        }
    }

    static void PruneStaleLedgerEvents()
    {
        // Keep current season plus a 7-day timezone safety margin; drop older months so ledger.json stays tiny.
        long cutoff = LocalSeasonStartMs() - 7L * 86400000L;
        bool changed = false;
        foreach (var kv in ledger.accounts.ToList())
        {
            var list = kv.Value;
            if (list == null || list.Count == 0) continue;
            int before = list.Count;
            list.RemoveAll(ev => ev == null || ev.tsMs < cutoff);
            if (list.Count != before) changed = true;
        }
        if (changed) SaveJson(ledgerPath, ledger);
    }

    static T LoadJson<T>(string path) where T : class
    {
        try
        {
            if (!File.Exists(path)) return null;
            string raw = File.ReadAllText(path, Encoding.UTF8);
            if (string.IsNullOrWhiteSpace(raw)) return null;
            return Json().Deserialize<T>(raw);
        }
        catch { return null; }
    }

    static void SaveJson(string path, object data)
    {
        try
        {
            if (string.IsNullOrEmpty(path)) return;
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            string tmp = path + ".tmp";
            File.WriteAllText(tmp, Json().Serialize(data), new UTF8Encoding(false));
            if (File.Exists(path)) File.Replace(tmp, path, null);
            else File.Move(tmp, path);
        }
        catch { }
    }

    static AccountState GetAccountState(string key, bool create)
    {
        AccountState acc;
        if (state.accounts.TryGetValue(key, out acc) && acc != null) return acc;
        if (!create) return null;
        acc = new AccountState();
        state.accounts[key] = acc;
        return acc;
    }

    static string GetConsent(string key)
    {
        if (string.IsNullOrEmpty(key)) return "";
        string val;
        return cfg.consents.TryGetValue(key, out val) ? (val ?? "") : "";
    }

    static long ParseLong(Dictionary<string, object> map, string key)
    {
        object v;
        if (map == null || !map.TryGetValue(key, out v) || v == null) return 0;
        long n;
        if (v is int) return (int)v;
        if (v is long) return (long)v;
        if (v is double) return (long)(double)v;
        if (v is decimal) return (long)(decimal)v;
        return long.TryParse(v.ToString(), out n) ? n : 0;
    }

    static string ParseString(Dictionary<string, object> map, string key)
    {
        object v;
        if (map == null || !map.TryGetValue(key, out v) || v == null) return "";
        return v.ToString().Trim();
    }

    internal static string HandleRoute(string method, string route, string rawBody)
    {
        string path = route.Split('?')[0];
        string query = route.Contains("?") ? route.Substring(route.IndexOf('?') + 1) : "";
        if (method == "GET" && path == "/leaderboard/status")
            return Json().Serialize(BuildStatus());
        if (method == "POST" && path == "/leaderboard/identity")
            return Json().Serialize(UpdateIdentity(rawBody));
        if (method == "POST" && path == "/leaderboard/bag")
            return Json().Serialize(UpdateBag(rawBody));
        if (method == "POST" && path == "/leaderboard/event")
            return Json().Serialize(RecordEvent(rawBody));
        if (method == "POST" && path == "/leaderboard/consent")
            return Json().Serialize(UpdateConsent(rawBody));
        if (method == "POST" && path == "/leaderboard/config")
            return Json().Serialize(UpdateConfig(rawBody));
        if (method == "POST" && path == "/leaderboard/sync")
            return Json().Serialize(TriggerSync(true));
        if (method == "GET" && path == "/leaderboard/boards")
            return FetchBoardsRaw(query);
        return "{\"ok\":false,\"error\":\"not_found\"}";
    }

    static object BuildStatus()
    {
        lock (Gate)
        {
            string key = IdentityKey(currentIdentity);
            string consent = GetConsent(key);
            AccountState acc = string.IsNullOrEmpty(key) ? null : GetAccountState(key, false);
            RemoteConfigCache rcfg = null;
            if (!string.IsNullOrEmpty(currentIdentity.region))
                remoteConfigs.TryGetValue(currentIdentity.region, out rcfg);
            long seasonStart = (rcfg != null && rcfg.seasonResetAtMs > 0) ? rcfg.seasonResetAtMs : LocalSeasonStartMs();
            string seasonId = (rcfg != null && !string.IsNullOrEmpty(rcfg.seasonId)) ? rcfg.seasonId : LocalSeasonId();
            double priorMean = (rcfg != null && rcfg.luckPriorMean > 0) ? rcfg.luckPriorMean : 3.0;
            int minChests = (rcfg != null && rcfg.minChests > 0) ? rcfg.minChests : 20;

            int localChests = 0;
            double localWeightSum = 0;
            List<ChestEvent> evList;
            if (!string.IsNullOrEmpty(key) && ledger.accounts.TryGetValue(key, out evList) && evList != null)
            {
                for (int i = 0; i < evList.Count; i++)
                {
                    if (evList[i].tsMs >= seasonStart)
                    {
                        localChests++;
                        localWeightSum += RarityWeight(evList[i].rarity);
                    }
                }
            }
            double localLuckIndex = Math.Round(ComputeLuckIndex(localChests, localWeightSum) * 100.0) / 100.0;
            return new
            {
                ok = true,
                apiUrl = cfg.apiUrl ?? "",
                configured = !string.IsNullOrWhiteSpace(cfg.apiUrl),
                loggedIn = currentIdentity.tappoUserId > 0,
                boundGameUid = currentIdentity.gameUid > 0,
                region = currentIdentity.region,
                nickname = currentIdentity.nickname,
                maskedUid = MaskUid(currentIdentity.gameUid),
                consent = consent,
                seasonId = seasonId,
                minChests = minChests,
                localChestCount = localChests,
                localLuckScore = localLuckIndex,
                localCollectionCount = (currentCollection.key == key && currentCollection.assetIds != null && currentCollection.assetIds.Count > 0)
                    ? currentCollection.assetIds.Count
                    : ((acc != null && acc.collectionAssetIds != null) ? acc.collectionAssetIds.Count : 0),
                lastSyncMs = acc != null ? acc.lastSyncMs : 0,
                risk = acc != null ? acc.risk : "",
                riskReason = acc != null ? acc.riskReason : "",
                hidden = acc != null && acc.hidden,
                lastError = acc != null ? acc.lastError : "",
                self = acc != null ? acc.self : null
            };
        }
    }

    static object UpdateIdentity(string rawBody)
    {
        Dictionary<string, object> map = null;
        try { map = Json().Deserialize<Dictionary<string, object>>(rawBody); } catch { }
        if (map == null) return new { ok = false };
        bool triggerAuto = false;
        lock (Gate)
        {
            string reg = ParseString(map, "region").ToLowerInvariant();
            if (reg != "global") reg = "cn";
            long tid = ParseLong(map, "tappoUserId");
            long gid = ParseLong(map, "gameUid");
            string nick = ParseString(map, "nickname");
            long consume = ParseLong(map, "totalClickConsume");
            if (tid <= 0) return new { ok = false };
            currentIdentity.region = reg;
            currentIdentity.tappoUserId = tid;
            currentIdentity.gameUid = gid;
            if (!string.IsNullOrEmpty(nick)) currentIdentity.nickname = nick;
            if (consume > 0) currentIdentity.totalClickConsume = consume;
            string key = IdentityKey(currentIdentity);
            if (!string.IsNullOrEmpty(key) && GetConsent(key) == "accepted")
            {
                AccountState acc = GetAccountState(key, false);
                if (pendingCollectionIds != null && pendingCollectionIds.Count > 0)
                {
                    ApplyCollectionLocked(key, pendingCollectionIds, "");
                    pendingCollectionIds = null;
                }
                else if ((currentCollection.key != key || currentCollection.assetIds == null || currentCollection.assetIds.Count == 0)
                    && acc != null && acc.collectionAssetIds != null && acc.collectionAssetIds.Count > 0)
                {
                    currentCollection.key = key;
                    currentCollection.assetIds = new List<long>(acc.collectionAssetIds);
                }
                if (acc == null || NowMs() - acc.lastSyncMs >= AutoSyncIntervalMs)
                    triggerAuto = true;
            }
        }
        if (triggerAuto) ThreadPool.QueueUserWorkItem(_ => TriggerSync(false));
        return BuildStatus();
    }

    static bool ApplyCollectionLocked(string key, List<long> list, string catalogVersion)
    {
        bool changed = currentCollection.key != key || currentCollection.assetIds == null || currentCollection.assetIds.Count != list.Count;
        currentCollection.key = key;
        currentCollection.assetIds = new List<long>(list);
        currentCollection.catalogVersion = catalogVersion ?? "";
        AccountState acc = GetAccountState(key, true);
        if (acc.collectionAssetIds == null || acc.collectionAssetIds.Count != list.Count)
        {
            acc.collectionAssetIds = new List<long>(list);
            SaveJson(statePath, state);
            changed = true;
        }
        return changed;
    }

    static object UpdateBag(string rawBody)
    {
        Dictionary<string, object> map = null;
        try { map = Json().Deserialize<Dictionary<string, object>>(rawBody); } catch { }
        if (map == null) return new { ok = false };
        bool triggerAuto = false;
        lock (Gate)
        {
            object rawIds;
            System.Collections.IEnumerable seq = null;
            if (map.TryGetValue("assetIds", out rawIds) && rawIds != null && !(rawIds is string))
                seq = rawIds as System.Collections.IEnumerable;
            if (seq == null) return new { ok = false };
            var seen = new HashSet<long>();
            var list = new List<long>();
            foreach (object item in seq)
            {
                long id;
                if (item != null && long.TryParse(item.ToString(), out id) && id > 0 && seen.Add(id))
                    list.Add(id);
            }
            if (list.Count == 0) return new { ok = true, ignored = true };
            list.Sort();
            string key = IdentityKey(currentIdentity);
            // 即使 user/me 尚未返回或用户尚未点击同意，也先仅在内存中暂存，避免启动竞态导致丢失背包快照。
            if (string.IsNullOrEmpty(key) || GetConsent(key) != "accepted")
            {
                pendingCollectionIds = list;
                return new { ok = true, deferred = true };
            }
            bool hadZeroBefore = currentCollection.key != key || currentCollection.assetIds == null || currentCollection.assetIds.Count == 0;
            bool changed = ApplyCollectionLocked(key, list, ParseString(map, "catalogVersion"));
            if (changed)
            {
                AccountState acc = GetAccountState(key, false);
                if (acc == null || hadZeroBefore || NowMs() - acc.lastSyncMs >= AutoSyncIntervalMs)
                    triggerAuto = true;
            }
        }
        if (triggerAuto) ThreadPool.QueueUserWorkItem(_ => TriggerSync(false));
        return new { ok = true };
    }

    static object RecordEvent(string rawBody)
    {
        Dictionary<string, object> map = null;
        try { map = Json().Deserialize<Dictionary<string, object>>(rawBody); } catch { }
        if (map == null) return new { ok = false };
        bool triggerAuto = false;
        lock (Gate)
        {
            string key = IdentityKey(currentIdentity);
            // 未同意时严禁写入本地账本。
            if (string.IsNullOrEmpty(key) || GetConsent(key) != "accepted")
                return new { ok = true, ignored = true };
            long assetId = ParseLong(map, "assetId");
            if (assetId <= 0) return new { ok = false };
            string source = ParseString(map, "source").ToLowerInvariant();
            if (source != "chest_right") source = "chest_left";
            string evId = ParseString(map, "id");
            if (string.IsNullOrEmpty(evId)) evId = Guid.NewGuid().ToString("N");
            long tsMs = ParseLong(map, "tsMs");
            if (tsMs <= 0) tsMs = NowMs();
            long consume = ParseLong(map, "clickConsume");
            if (consume <= 0) consume = 1000;
            List<ChestEvent> list;
            if (!ledger.accounts.TryGetValue(key, out list) || list == null)
            {
                list = new List<ChestEvent>();
                ledger.accounts[key] = list;
            }
            for (int i = list.Count - 1; i >= Math.Max(0, list.Count - 32); i--)
            {
                if (list[i].id == evId) return new { ok = true, duplicate = true };
            }
            list.Add(new ChestEvent
            {
                id = evId,
                tsMs = tsMs,
                source = source,
                assetId = assetId,
                type = ParseString(map, "type"),
                rarity = ParseString(map, "rarity"),
                clickConsume = consume
            });
            PruneLedger(list);
            SaveJson(ledgerPath, ledger);
            AccountState acc = GetAccountState(key, false);
            if (acc == null || NowMs() - acc.lastSyncMs >= AutoSyncIntervalMs)
                triggerAuto = true;
        }
        if (triggerAuto) ThreadPool.QueueUserWorkItem(_ => TriggerSync(false));
        return new { ok = true };
    }

    static void PruneLedger(List<ChestEvent> list)
    {
        if (list == null) return;
        DateTime now = DateTime.UtcNow;
        DateTime prevMonth = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc).AddMonths(-1);
        long cutoffMs = (long)(prevMonth - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds;
        list.RemoveAll(e => e == null || e.tsMs < cutoffMs);
        if (list.Count > MaxLedgerEvents)
            list.RemoveRange(0, list.Count - MaxLedgerEvents);
    }

    static object UpdateConsent(string rawBody)
    {
        Dictionary<string, object> map = null;
        try { map = Json().Deserialize<Dictionary<string, object>>(rawBody); } catch { }
        string action = ParseString(map, "action").ToLowerInvariant();
        string key;
        string tokenToCall = "";
        string baseUrl = "";
        lock (Gate)
        {
            key = IdentityKey(currentIdentity);
            if (string.IsNullOrEmpty(key)) return new { ok = false, error = "未检测到已绑定游戏角色的登录账号" };
            baseUrl = (cfg.apiUrl ?? "").Trim().TrimEnd('/');
            AccountState acc = GetAccountState(key, false);
            tokenToCall = acc != null ? acc.token : "";
            if (action == "accept" || action == "resume")
            {
                cfg.consents[key] = "accepted";
                SaveJson(configPath, cfg);
                if (action == "accept")
                {
                    // 用户明确点击「同意并参与 / 重新启用」时，首次同步带上 rejoin=true，避免曾退出隐藏的账号需要二次同步才能恢复上榜。
                    AccountState accToJoin = GetAccountState(key, true);
                    accToJoin.hidden = true;
                    accToJoin.lastError = "";
                    accToJoin.lastAttemptMs = 0;
                    SaveJson(statePath, state);
                }
                if (pendingCollectionIds != null && pendingCollectionIds.Count > 0)
                {
                    ApplyCollectionLocked(key, pendingCollectionIds, "");
                    pendingCollectionIds = null;
                }
            }
            else if (action == "decline")
            {
                cfg.consents[key] = "declined";
                SaveJson(configPath, cfg);
            }
            else if (action == "pause")
            {
                cfg.consents[key] = "paused";
                SaveJson(configPath, cfg);
            }
            else if (action == "withdraw")
            {
                cfg.consents[key] = "declined";
                ledger.accounts.Remove(key);
                // 服务端 /v1/withdraw 会保留既有设备 token，仅隐藏排名；本地同样保留 token 并标记 hidden=true，
                // 避免用户重新启用排行榜时丢失凭据、白白消耗恢复冷却或触发 token_reissued 告警。
                if (acc != null)
                {
                    acc.hidden = true;
                    acc.self = null;
                    acc.collectionAssetIds = null;
                    acc.lastError = "";
                    acc.lastSyncMs = 0;
                    acc.lastAttemptMs = 0;
                    acc.nextSyncAfterMs = 0;
                }
                SaveJson(configPath, cfg);
                SaveJson(ledgerPath, ledger);
                SaveJson(statePath, state);
            }
            else if (action == "delete")
            {
                cfg.consents[key] = "declined";
                ledger.accounts.Remove(key);
                state.accounts.Remove(key);
                SaveJson(configPath, cfg);
                SaveJson(ledgerPath, ledger);
                SaveJson(statePath, state);
            }
            else return new { ok = false, error = "invalid_action" };
        }
        if ((action == "withdraw" || action == "delete") && !string.IsNullOrEmpty(baseUrl) && !string.IsNullOrEmpty(tokenToCall))
        {
            try
            {
                string method = action == "delete" ? "DELETE" : "POST";
                string endpoint = action == "delete" ? "/v1/me" : "/v1/withdraw";
                int code; string respEtag;
                HttpRequest(method, baseUrl + endpoint, tokenToCall, null, null, out code, out respEtag);
            }
            catch { }
        }
        if (action == "accept" || action == "resume")
            ThreadPool.QueueUserWorkItem(_ => TriggerSync(true));
        return BuildStatus();
    }

    static object UpdateConfig(string rawBody)
    {
        Dictionary<string, object> map = null;
        try { map = Json().Deserialize<Dictionary<string, object>>(rawBody); } catch { }
        string url = ParseString(map, "apiUrl").TrimEnd('/');
        if (!string.IsNullOrEmpty(url) && !url.StartsWith("http://", StringComparison.OrdinalIgnoreCase) && !url.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            return new { ok = false, error = "API 地址必须以 http:// 或 https:// 开头" };
        lock (Gate)
        {
            cfg.apiUrl = url;
            SaveJson(configPath, cfg);
        }
        return BuildStatus();
    }

    static RemoteConfigCache EnsureRemoteConfig(string baseUrl, string region)
    {
        RemoteConfigCache cached;
        lock (Gate)
        {
            if (remoteConfigs.TryGetValue(region, out cached) && NowMs() - cached.fetchedAtMs < ConfigCacheMs)
                return cached;
        }
        try
        {
            int code; string etag;
            string raw = HttpRequest("GET", baseUrl + "/v1/config?region=" + Uri.EscapeDataString(region), null, null, null, out code, out etag);
            if (code == 200 && !string.IsNullOrEmpty(raw))
            {
                var data = Json().Deserialize<Dictionary<string, object>>(raw);
                if (data != null && ParseLong(data, "schema") == 1)
                {
                    var next = new RemoteConfigCache
                    {
                        fetchedAtMs = NowMs(),
                        enabled = !data.ContainsKey("enabled") || !Equals(data["enabled"], false),
                        seasonId = ParseString(data, "seasonId"),
                        seasonResetAtMs = ParseLong(data, "seasonResetAtMs"),
                        minChests = (int)Math.Max(1, ParseLong(data, "minChests"))
                    };
                    object pm;
                    double pmVal;
                    if (data.TryGetValue("luckPriorMean", out pm) && pm != null && double.TryParse(pm.ToString(), out pmVal) && pmVal > 0)
                        next.luckPriorMean = pmVal;
                    lock (Gate) { remoteConfigs[region] = next; }
                    return next;
                }
            }
        }
        catch { }
        return null;
    }

    internal static object TriggerSync(bool manual)
    {
        if (Interlocked.CompareExchange(ref syncInFlight, 1, 0) != 0)
            return new { ok = false, error = "同步正在进行中" };
        try
        {
            string baseUrl, key, region, nickname, token;
            long tappoUserId, gameUid, totalClickConsume;
            List<long> assetIds = null;
            string catalogVersion = "";
            List<ChestEvent> eventsCopy = new List<ChestEvent>();
            bool shouldRejoin = false;

            lock (Gate)
            {
                baseUrl = (cfg.apiUrl ?? "").Trim().TrimEnd('/');
                if (string.IsNullOrEmpty(baseUrl)) return new { ok = false, error = "未配置排行榜服务地址" };
                key = IdentityKey(currentIdentity);
                if (string.IsNullOrEmpty(key)) return new { ok = false, error = "当前账号未绑定游戏角色" };
                if (GetConsent(key) != "accepted") return new { ok = false, error = "尚未开启排行榜参与" };
                AccountState acc = GetAccountState(key, true);
                long now = NowMs();
                string today = UtcDayKey();
                if (acc.acceptedDay != today) { acc.acceptedDay = today; acc.acceptedCount = 0; }
                if (acc.acceptedCount >= MaxAcceptedPerDay) return new { ok = false, error = "今日同步次数已达上限" };
                long minWait = manual ? ManualSyncThrottleMs : Math.Max(AutoSyncIntervalMs, acc.nextSyncAfterMs);
                if (acc.lastAttemptMs > 0 && now - acc.lastAttemptMs < minWait)
                    return new { ok = false, error = manual ? "同步过于频繁，请稍后再试" : "throttled" };
                acc.lastAttemptMs = now;
                region = currentIdentity.region;
                tappoUserId = currentIdentity.tappoUserId;
                gameUid = currentIdentity.gameUid;
                nickname = currentIdentity.nickname;
                totalClickConsume = currentIdentity.totalClickConsume;
                token = acc.token ?? "";
                shouldRejoin = acc.hidden;
                if (currentCollection.key == key && currentCollection.assetIds != null && currentCollection.assetIds.Count > 0)
                {
                    assetIds = new List<long>(currentCollection.assetIds);
                    catalogVersion = currentCollection.catalogVersion ?? "";
                }
                else if (acc.collectionAssetIds != null && acc.collectionAssetIds.Count > 0)
                {
                    assetIds = new List<long>(acc.collectionAssetIds);
                }
                List<ChestEvent> stored;
                if (ledger.accounts.TryGetValue(key, out stored) && stored != null)
                    eventsCopy.AddRange(stored);
            }

            RemoteConfigCache rcfg = EnsureRemoteConfig(baseUrl, region);
            if (rcfg != null && !rcfg.enabled)
                return new { ok = false, error = "排行榜服务暂未开放" };
            long seasonResetMs = (rcfg != null && rcfg.seasonResetAtMs > 0) ? rcfg.seasonResetAtMs : LocalSeasonStartMs();
            string seasonId = (rcfg != null && !string.IsNullOrEmpty(rcfg.seasonId)) ? rcfg.seasonId : LocalSeasonId();

            var seasonEvents = new List<object>();
            for (int i = 0; i < eventsCopy.Count; i++)
            {
                ChestEvent e = eventsCopy[i];
                if (e != null && e.tsMs >= seasonResetMs)
                {
                    seasonEvents.Add(new
                    {
                        id = e.id,
                        tsMs = e.tsMs,
                        source = e.source,
                        assetId = e.assetId,
                        type = e.type,
                        rarity = e.rarity,
                        clickConsume = e.clickConsume
                    });
                }
            }

            var payload = new Dictionary<string, object>();
            payload["schema"] = 1;
            payload["clientSchema"] = 2;
            payload["seasonId"] = seasonId;
            payload["tappoUserId"] = tappoUserId;
            payload["gameUid"] = gameUid;
            payload["region"] = region;
            payload["nickname"] = nickname;
            payload["totalClickConsume"] = totalClickConsume;
            payload["clientVersion"] = clientVersion;
            payload["nonce"] = Guid.NewGuid().ToString("N").Substring(0, 16);
            if (shouldRejoin) payload["rejoin"] = true;
            if (assetIds != null && assetIds.Count > 0)
                payload["collection"] = new { assetIds = assetIds, catalogVersion = catalogVersion };
            payload["luck"] = new { chestCount = seasonEvents.Count, events = seasonEvents };

            string bodyJson = Json().Serialize(payload);
            int statusCode; string respEtag;
            string raw = HttpRequest("POST", baseUrl + "/v1/sync", token, bodyJson, null, out statusCode, out respEtag);
            // 401 且本地有旧 token 时，清除旧 token 重试一次（严格遵守规范，不无限重试）。
            if (statusCode == 401 && !string.IsNullOrEmpty(token))
            {
                token = "";
                raw = HttpRequest("POST", baseUrl + "/v1/sync", null, bodyJson, null, out statusCode, out respEtag);
            }

            Dictionary<string, object> resp = null;
            try { if (!string.IsNullOrEmpty(raw)) resp = Json().Deserialize<Dictionary<string, object>>(raw); } catch { }

            lock (Gate)
            {
                AccountState acc = GetAccountState(key, true);
                if (statusCode == 200 && resp != null)
                {
                    string newToken = ParseString(resp, "token");
                    if (!string.IsNullOrEmpty(newToken)) acc.token = newToken;
                    acc.lastSyncMs = NowMs();
                    acc.acceptedDay = UtcDayKey();
                    acc.acceptedCount++;
                    long nextAfter = ParseLong(resp, "nextSyncAfterMs");
                    if (nextAfter > 0) acc.nextSyncAfterMs = nextAfter;
                    acc.risk = ParseString(resp, "risk");
                    acc.riskReason = ParseString(resp, "riskReason");
                    acc.hidden = resp.ContainsKey("hidden") && Equals(resp["hidden"], true);
                    acc.lastError = "";
                    object selfObj;
                    if (resp.TryGetValue("self", out selfObj) && selfObj is Dictionary<string, object>)
                        acc.self = (Dictionary<string, object>)selfObj;
                    SaveJson(statePath, state);
                    return BuildStatus();
                }
                string reason = ParseString(resp, "reason");
                string msg = ParseString(resp, "message").ToLowerInvariant();
                if (statusCode == 409) acc.lastError = "双 UID 冲突（待复核）";
                else if (statusCode == 429) acc.lastError = reason == "risk_pending" ? "数据待复核" : "同步过于频繁";
                else if (statusCode == 426) acc.lastError = "请更新 Helper 版本";
                else if (statusCode == 401)
                {
                    acc.token = "";
                    if (msg.Contains("cooldown")) acc.lastError = "凭据恢复冷却中，请 1 天后再试或联系管理员点「允许重领」";
                    else if (msg.Contains("limited")) acc.lastError = "当前网络恢复次数过多，请 1 小时后再试";
                    else if (msg.Contains("disabled")) acc.lastError = "服务端已关闭自动恢复凭据，请联系管理员处理";
                    else acc.lastError = "排行榜凭据失效，请稍后重试";
                }
                else if (statusCode == 403) acc.lastError = "排行榜服务暂未开放";
                else acc.lastError = "同步失败（HTTP " + statusCode + "）";
                SaveJson(statePath, state);
                return new { ok = false, status = statusCode, reason = reason, error = acc.lastError };
            }
        }
        catch (Exception ex)
        {
            return new { ok = false, error = "连接排行榜服务失败：" + ex.Message };
        }
        finally
        {
            Interlocked.Exchange(ref syncInFlight, 0);
        }
    }

    static string FetchBoardsRaw(string query)
    {
        string board = "luck", region = "cn", seasonId = "";
        foreach (string pair in (query ?? "").Split('&'))
        {
            int idx = pair.IndexOf('=');
            if (idx <= 0) continue;
            string k = Uri.UnescapeDataString(pair.Substring(0, idx));
            string v = Uri.UnescapeDataString(pair.Substring(idx + 1));
            if (k == "board" && (v == "luck" || v == "collection")) board = v;
            else if (k == "region" && (v == "cn" || v == "global")) region = v;
            else if (k == "seasonId") seasonId = v;
        }

        string baseUrl, token = "", cachedEtag = "", cachedPayload = "";
        string cacheKey;
        lock (Gate)
        {
            baseUrl = (cfg.apiUrl ?? "").Trim().TrimEnd('/');
            string key = IdentityKey(currentIdentity);
            if (string.IsNullOrEmpty(key) || GetConsent(key) != "accepted")
                return "{\"ok\":false,\"error\":\"尚未同意参与排行榜\"}";
            AccountState acc = GetAccountState(key, false);
            if (acc != null) token = acc.token ?? "";
            cacheKey = region + ":" + board + ":" + (string.IsNullOrEmpty(seasonId) ? "current" : seasonId);
            BoardCache bc;
            if (state.boards.TryGetValue(cacheKey, out bc) && bc != null)
            {
                cachedEtag = bc.etag ?? "";
                cachedPayload = bc.payload ?? "";
            }
        }
        if (string.IsNullOrEmpty(baseUrl))
            return "{\"ok\":false,\"error\":\"排行榜服务尚未配置\"}";

        try
        {
            string url = baseUrl + "/v1/boards?board=" + board + "&region=" + region + "&limit=100";
            if (!string.IsNullOrEmpty(seasonId)) url += "&seasonId=" + Uri.EscapeDataString(seasonId);
            int code; string respEtag;
            string raw = HttpRequest("GET", url, token, null, cachedEtag, out code, out respEtag);
            if (code == 304 && !string.IsNullOrEmpty(cachedPayload))
                return cachedPayload;
            if (code == 200 && !string.IsNullOrEmpty(raw))
            {
                lock (Gate)
                {
                    state.boards[cacheKey] = new BoardCache
                    {
                        etag = respEtag ?? "",
                        fetchedAtMs = NowMs(),
                        payload = raw
                    };
                    SaveJson(statePath, state);
                }
                return raw;
            }
        }
        catch { }
        if (!string.IsNullOrEmpty(cachedPayload)) return cachedPayload;
        return "{\"ok\":false,\"error\":\"榜单暂不可用，请稍后重试\"}";
    }

    static readonly double LuckMean = 0.90 * 1.0 + 0.095 * 3.0 + 0.0049 * 10.0 + 0.0001 * 30.0;
    static readonly double LuckStdDev = Math.Sqrt((0.90 * 1.0 + 0.095 * 9.0 + 0.0049 * 100.0 + 0.0001 * 900.0) - LuckMean * LuckMean);

    static double NormalCdf(double z)
    {
        double x = Math.Abs(z) / Math.Sqrt(2.0);
        double t = 1.0 / (1.0 + 0.3275911 * x);
        double erf = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t
            - 0.284496736) * t + 0.254829592) * t * Math.Exp(-x * x);
        return 0.5 * (1.0 + (z >= 0 ? erf : -erf));
    }

    static double ComputeLuckIndex(int count, double sum)
    {
        if (count <= 0) return 0.0;
        double z = (sum - count * LuckMean) / (LuckStdDev * Math.Sqrt(count));
        double idx = NormalCdf(z) * 100.0;
        if (idx < 0.0) return 0.0;
        if (idx > 100.0) return 100.0;
        return idx;
    }

    static string HttpRequest(string method, string url, string bearerToken, string jsonBody, string ifNoneMatch, out int statusCode, out string responseEtag)
    {
        statusCode = 0;
        responseEtag = "";
        HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
        req.Method = method;
        req.Timeout = HttpTimeoutMs;
        req.ReadWriteTimeout = HttpTimeoutMs;
        req.UserAgent = "Fantasicrap/WuwatappoHelper/" + clientVersion;
        req.Accept = "application/json";
        req.Headers["X-Wuwa-Schema"] = "2";
        req.CookieContainer = null;
        if (!string.IsNullOrEmpty(bearerToken))
            req.Headers["Authorization"] = "Bearer " + bearerToken;
        if (!string.IsNullOrEmpty(ifNoneMatch))
            req.Headers["If-None-Match"] = ifNoneMatch;
        if (jsonBody != null)
        {
            byte[] bytes = Encoding.UTF8.GetBytes(jsonBody);
            req.ContentType = "application/json; charset=utf-8";
            req.ContentLength = bytes.Length;
            using (Stream reqStream = req.GetRequestStream())
                reqStream.Write(bytes, 0, bytes.Length);
        }
        try
        {
            using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
            {
                statusCode = (int)resp.StatusCode;
                responseEtag = resp.Headers["ETag"] ?? "";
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
                    responseEtag = errResp.Headers["ETag"] ?? "";
                    if (statusCode == 304) return "";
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
