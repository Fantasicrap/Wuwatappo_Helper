using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;

static class HelperUpdate
{
    const string Repo = "Fantasicrap/Wuwatappo_Helper";
    const string Releases = "https://github.com/" + Repo + "/releases";
    const string MirrorHost = "gh-proxy.com";
    const string GitHubSource = "github", MirrorSource = "gh-proxy";
    const string ChinaHost = "mc-wuwatappo.kurogames-global.com";
    const string GlobalHost = "wutheringwaves-wuwatappo.kurogames-global.com";
    const string InstalledName = "Wuwatappo_Helper.exe";
    const string Worker = "--apply-helper-update";
    const long MaxDownload = 256L * 1024 * 1024;
    const long MaxHotUi = 8L * 1024 * 1024;
    static readonly object Gate = new object();
    static readonly string Folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Wuwatappo_Helper", "update");
    static readonly string Exe = Assembly.GetExecutingAssembly().Location;
    static string StagePath(string launcher, Version version)
    {
        return Path.Combine(Path.GetDirectoryName(Path.GetFullPath(launcher)), "runtime", "helper-update", "v" + version);
    }
    internal static bool GlobalRegion { get; set; }
    static string OfficialHost { get { return GlobalRegion ? GlobalHost : ChinaHost; } }
    static string CheckedPath { get { return Path.Combine(Folder, "checked-" + Current + (GlobalRegion ? "-global" : "") + ".txt"); } }
    static string OfficialPath { get { return Path.Combine(Folder, GlobalRegion ? "official-global.txt" : "official.txt"); } }
    static readonly string SourcePath = Path.Combine(Folder, "download-source.txt");
    static string HotUiFolder { get { return Path.Combine(Folder, "hot-ui", Current.ToString()); } }
    static string downloadSource = ReadText(SourcePath) == MirrorSource ? MirrorSource : GitHubSource;
    static string state = "idle", message = "", releaseUrl = Releases;
    static Version official;
    static Release candidate;
    static string downloaded;
    static bool busy, automatic, requested;
    static long downloadedBytes, totalBytes;
    static bool hotUiLoaded;
    static string hotUiContent;
    static Version hotUiVersion;
    static int uiRevision;

    internal static Version Current { get { return Assembly.GetExecutingAssembly().GetName().Version; } }
    internal static bool IsRestarting { get { lock (Gate) return requested; } }
    internal static Version EffectiveCurrent { get { lock (Gate) { EnsureHotUiLoaded(); return hotUiVersion != null && hotUiVersion > Current ? hotUiVersion : Current; } } }
    internal static string HotUiContent { get { lock (Gate) { EnsureHotUiLoaded(); return hotUiContent; } } }
    internal static int UiRevision { get { lock (Gate) { EnsureHotUiLoaded(); return uiRevision; } } }
    internal static bool PreferMirror { get { lock (Gate) return downloadSource == MirrorSource; } }
    internal static string RepositoryName { get { return Repo; } }
    internal static HttpWebResponse OpenAllowed(Uri uri, bool asset, bool mirror = false) { return Open(uri, asset, mirror); }
    internal static object ReadAllowedJson(Uri uri) { return ReadJson(uri); }
    internal static void CopyStreamLimited(Stream input, Stream output, long limit, Stopwatch deadline, Action<long> onProgress) { CopyLimited(input, output, limit, deadline, onProgress); }

    sealed class Release
    {
        public Version Version;
        public string Name, Digest, Url;
        public long Size;
        public string PatchName, PatchDigest, PatchUrl;
        public long PatchSize;
        public string HotUiName, HotUiDigest, HotUiUrl;
        public long HotUiSize;
    }

    static string FileName(Version v) { return "Wuwatappo_Helper-" + v + ".exe"; }
    static string PatchFileName(Version from, Version to) { return "Wuwatappo_Helper-" + to + "-from-" + from + ".wtdelta"; }
    static string HotUiFileName(Version exeVer, Version to) { return "Wuwatappo_Helper-" + to + "-hotui-for-" + exeVer + ".js"; }
    static Version Base(Version v) { return new Version(v.Major, v.Minor, v.Build); }

    static void EnsureHotUiLoaded()
    {
        if (hotUiLoaded) return;
        hotUiLoaded = true;
        try
        {
            string metaPath = Path.Combine(HotUiFolder, "meta.txt");
            string uiPath = Path.Combine(HotUiFolder, "controller-ui.js");
            if (!File.Exists(metaPath) || !File.Exists(uiPath)) return;
            var lines = File.ReadAllLines(metaPath);
            if (lines.Length < 2) return;
            var ver = ParseVersion(lines[0].Trim(), 4);
            string sha = lines[1].Trim().ToLowerInvariant();
            if (ver == null || ver <= Current || !Regex.IsMatch(sha, @"\A[0-9a-f]{64}\z")) return;
            long len = new FileInfo(uiPath).Length;
            if (len < 1024 || len > MaxHotUi || Hash(uiPath) != sha) return;
            string text = File.ReadAllText(uiPath, System.Text.Encoding.UTF8);
            if (String.IsNullOrWhiteSpace(text) || text.IndexOf("mountHelperUpdate", StringComparison.Ordinal) < 0) return;
            hotUiContent = text;
            hotUiVersion = ver;
            uiRevision = 1;
        }
        catch (Exception ex)
        {
            Trace.WriteLine("[Helper hot-ui load] " + ex.GetType().Name + ": " + ex.Message);
        }
    }

    static string FormatSize(long bytes)
    {
        if (bytes >= 1024L * 1024L) return (bytes / 1048576.0).ToString("0.0", System.Globalization.CultureInfo.InvariantCulture) + " MB";
        return Math.Max(1L, (bytes + 512L) / 1024L) + " KB";
    }

    static Version ParseVersion(string value, int parts)
    {
        Version parsed;
        return value != null && Version.TryParse(value, out parsed) && parsed.ToString() == value &&
            (parts == 4 ? parsed.Revision >= 0 : parsed.Build >= 0 && parsed.Revision < 0) ? parsed : null;
    }

    static bool ShouldCheckOnStartup(Version current, Version upstream, Version previous)
    {
        return upstream != null && upstream > Base(current) && upstream != previous;
    }

    static Dictionary<string, object> Object(object value) { return value as Dictionary<string, object>; }
    static object Value(Dictionary<string, object> data, string key)
    {
        object value;
        return data != null && data.TryGetValue(key, out value) ? value : null;
    }

    static Release SelectRelease(object payload, Version current, Version upstream)
    {
        return SelectReleaseWithActive(payload, current, upstream, null);
    }

    static Release SelectReleaseWithActive(object payload, Version current, Version upstream, Version effectiveCurrent)
    {
        var rows = payload as object[];
        if (rows == null) throw new InvalidDataException("GitHub 发布清单格式异常。");
        var active = effectiveCurrent != null && effectiveCurrent > current ? effectiveCurrent : current;
        var target = upstream != null && upstream > Base(active) ? upstream : Base(active);
        Release best = null;
        foreach (var row in rows)
        {
            var data = Object(row);
            if (!Equals(Value(data, "draft"), false) || !Equals(Value(data, "prerelease"), false)) continue;
            string tag = Value(data, "tag_name") as string;
            var version = tag != null && tag.StartsWith("v", StringComparison.Ordinal) ? ParseVersion(tag.Substring(1), 4) : null;
            if (version == null || Base(version) != target || version <= active || (best != null && version <= best.Version)) continue;
            var assets = Value(data, "assets") as object[];
            if (assets == null) continue;
            string name = FileName(version), url = Releases + "/download/" + tag + "/" + name;
            string patchName = PatchFileName(current, version), patchUrl = Releases + "/download/" + tag + "/" + patchName;
            string hotUiName = HotUiFileName(current, version), hotUiUrl = Releases + "/download/" + tag + "/" + hotUiName;
            Release found = null;
            string foundPatchDigest = null;
            long foundPatchSize = 0;
            string foundHotUiDigest = null;
            long foundHotUiSize = 0;
            foreach (var asset in assets)
            {
                var file = Object(asset);
                var assetName = Value(file, "name") as string;
                if (Equals(assetName, name))
                {
                    string digest = Value(file, "digest") as string;
                    long size;
                    if (!Equals(Value(file, "browser_download_url"), url) || !long.TryParse(Convert.ToString(Value(file, "size")), out size) ||
                        size < 1 || size > MaxDownload || digest == null || !Regex.IsMatch(digest, @"\Asha256:[0-9a-f]{64}\z"))
                        throw new InvalidDataException("GitHub 更新附件缺少有效的大小、下载地址或 SHA-256。");
                    found = new Release { Version = version, Name = name, Url = url, Size = size, Digest = digest.Substring(7) };
                }
                else if (Equals(assetName, patchName))
                {
                    string digest = Value(file, "digest") as string;
                    long size;
                    if (Equals(Value(file, "browser_download_url"), patchUrl) && long.TryParse(Convert.ToString(Value(file, "size")), out size) &&
                        size >= 92 && size <= MaxDownload && digest != null && Regex.IsMatch(digest, @"\Asha256:[0-9a-f]{64}\z"))
                    {
                        foundPatchDigest = digest.Substring(7);
                        foundPatchSize = size;
                    }
                }
                else if (Equals(assetName, hotUiName))
                {
                    string digest = Value(file, "digest") as string;
                    long size;
                    if (Equals(Value(file, "browser_download_url"), hotUiUrl) && long.TryParse(Convert.ToString(Value(file, "size")), out size) &&
                        size >= 1024 && size <= MaxHotUi && digest != null && Regex.IsMatch(digest, @"\Asha256:[0-9a-f]{64}\z"))
                    {
                        foundHotUiDigest = digest.Substring(7);
                        foundHotUiSize = size;
                    }
                }
            }
            if (found != null)
            {
                if (foundPatchDigest != null && foundPatchSize < found.Size)
                {
                    found.PatchName = patchName;
                    found.PatchUrl = patchUrl;
                    found.PatchSize = foundPatchSize;
                    found.PatchDigest = foundPatchDigest;
                }
                if (foundHotUiDigest != null)
                {
                    found.HotUiName = hotUiName;
                    found.HotUiUrl = hotUiUrl;
                    found.HotUiSize = foundHotUiSize;
                    found.HotUiDigest = foundHotUiDigest;
                }
                best = found;
            }
        }
        return best;
    }

    static bool SecureHost(Uri uri, string host)
    {
        return uri != null && uri.IsAbsoluteUri && uri.Scheme == Uri.UriSchemeHttps && uri.IsDefaultPort &&
            uri.UserInfo.Length == 0 && String.Equals(uri.Host, host, StringComparison.OrdinalIgnoreCase);
    }

    static bool AllowedAssetHost(Uri uri, bool mirror)
    {
        return mirror ? SecureHost(uri, MirrorHost) : SecureHost(uri, "github.com") ||
            SecureHost(uri, "release-assets.githubusercontent.com") || SecureHost(uri, "objects.githubusercontent.com");
    }

    static HttpWebResponse Open(Uri uri, bool asset, bool mirror = false)
    {
        for (int hop = 0; hop < 5; hop++)
        {
            bool valid = asset ? AllowedAssetHost(uri, mirror) : SecureHost(uri, "api.github.com") || SecureHost(uri, OfficialHost);
            if (!valid) throw new InvalidDataException("更新地址不在允许的服务器范围内。");
            var req = (HttpWebRequest)WebRequest.Create(uri);
            req.UserAgent = "Wuwatappo_Helper/" + Current;
            req.Accept = asset ? "application/octet-stream" : "application/json";
            req.AllowAutoRedirect = false;
            req.Timeout = 12000;
            req.ReadWriteTimeout = 20000;
            var response = (HttpWebResponse)req.GetResponse();
            int code = (int)response.StatusCode;
            if (code == 200) return response;
            string location = response.Headers[HttpResponseHeader.Location];
            response.Dispose();
            if (code < 300 || code >= 400 || !asset || String.IsNullOrEmpty(location))
                throw new IOException("更新服务器返回 HTTP " + code + "。");
            uri = new Uri(uri, location);
        }
        throw new IOException("更新下载重定向次数过多。");
    }

    static void CopyLimited(Stream input, Stream output, long limit, Stopwatch deadline = null, Action<long> onProgress = null)
    {
        var buffer = new byte[81920];
        long count = 0;
        int read;
        while ((read = input.Read(buffer, 0, buffer.Length)) > 0)
        {
            if (deadline != null && deadline.ElapsedMilliseconds >= 180000) throw new IOException("加速下载超时。");
            count += read;
            if (count > limit) throw new InvalidDataException("更新文件超过预期大小。");
            output.Write(buffer, 0, read);
            if (onProgress != null) onProgress(count);
        }
    }

    static object ReadJson(Uri uri)
    {
        using (var response = Open(uri, false))
        using (var input = response.GetResponseStream())
        using (var data = new MemoryStream())
        {
            CopyLimited(input, data, 4 * 1024 * 1024);
            return new JavaScriptSerializer { MaxJsonLength = 4 * 1024 * 1024 }.DeserializeObject(System.Text.Encoding.UTF8.GetString(data.ToArray()));
        }
    }

    static Version ReadOfficial()
    {
        string index = "https://" + OfficialHost + "/app/json-host/" + (GlobalRegion ? "latest-global_host.json" : "latest_host.json");
        var data = Object(ReadJson(new Uri(index + "?v=" + DateTime.UtcNow.Ticks)));
        Uri uri;
        if (!Uri.TryCreate(Value(data, "url") as string, UriKind.Absolute, out uri) || !SecureHost(uri, OfficialHost))
            throw new InvalidDataException("官方版本清单地址无效。");
        var version = ParseVersion(Value(Object(ReadJson(uri)), "version") as string, 3);
        if (version == null) throw new InvalidDataException("官方版本号无效。");
        return version;
    }

    static string ReadText(string path) { try { return File.ReadAllText(path).Trim(); } catch (IOException) { return ""; } catch (UnauthorizedAccessException) { return ""; } }

    static void Remember(string path, string value)
    {
        Directory.CreateDirectory(Folder);
        string temporary = path + ".tmp";
        try
        {
            File.WriteAllText(temporary, value);
            if (File.Exists(path)) File.Replace(temporary, path, null);
            else File.Move(temporary, path);
        }
        finally { if (File.Exists(temporary)) File.Delete(temporary); }
    }

    static void SetState(string next, string text)
    {
        lock (Gate) { state = next; message = text; }
    }

    internal static bool SetDownloadSource(string source)
    {
        if (source != GitHubSource && source != MirrorSource) return false;
        lock (Gate)
        {
            if (busy || requested) return false;
            try { if (downloadSource != source) Remember(SourcePath, source); }
            catch (IOException) { return false; }
            catch (UnauthorizedAccessException) { return false; }
            downloadSource = source;
            return true;
        }
    }

    internal static bool Start(bool startup)
    {
        bool preferMirror;
        lock (Gate)
        {
            if (busy || requested || state == "ready") return false;
            busy = true;
            automatic = startup;
            preferMirror = downloadSource == MirrorSource;
            state = "checking";
            message = "正在检查更新…";
        }
        ThreadPool.QueueUserWorkItem(_ => Check(startup, preferMirror));
        return true;
    }

    static void Check(bool startup, bool preferMirror)
    {
        bool autoCheck = false;
        try
        {
            ServicePointManager.SecurityProtocol |= SecurityProtocolType.Tls12;
            var previous = ParseVersion(ReadText(CheckedPath), 3);
            if (startup) Remember(CheckedPath, "");
            Version upstream;
            try { upstream = ReadOfficial(); Remember(OfficialPath, upstream.ToString()); }
            catch (WebException) { upstream = ParseVersion(ReadText(OfficialPath), 3); }
            catch (InvalidDataException) { upstream = ParseVersion(ReadText(OfficialPath), 3); }
            lock (Gate) official = upstream;
            bool ahead = upstream != null && upstream > Base(Current);
            if (startup && !ShouldCheckOnStartup(Current, upstream, previous))
            {
                SetState(ahead ? "waiting" : "idle", ahead ? "官方已升版，可手动检查 Helper 适配版。" : "");
                return;
            }
            autoCheck = startup;
            var activeVer = EffectiveCurrent;
            var release = SelectReleaseWithActive(ReadJson(new Uri("https://api.github.com/repos/" + Repo + "/releases?per_page=30")), Current, upstream, activeVer);
            if (release == null)
            {
                if (ahead) Remember(CheckedPath, upstream.ToString());
                SetState(ahead ? "waiting" : "current", ahead ? "GitHub 暂无适配官方 " + upstream + " 的 Helper，可继续使用当前版本。" : "当前已是此版本系列的最新版。");
                return;
            }
            lock (Gate) releaseUrl = Releases + "/tag/v" + release.Version;
            if (!String.IsNullOrEmpty(release.HotUiUrl) && TryApplyHotUi(release, preferMirror, FetchAsset))
            {
                if (ahead) Remember(CheckedPath, upstream.ToString());
                return;
            }
            bool usedPatch;
            var file = StageReleaseWithPatch(release, StagePath(Exe, release.Version), preferMirror, FetchAsset, out usedPatch);
            if (ahead) Remember(CheckedPath, upstream.ToString());
            lock (Gate)
            {
                candidate = release;
                downloaded = file;
                state = "ready";
                message = usedPatch
                    ? "Helper v" + release.Version + " 已通过增量补丁（" + FormatSize(release.PatchSize) + "）完成校验。"
                    : "Helper v" + release.Version + " 已下载并校验。";
            }
        }
        catch (Exception ex)
        {
            SetState("error", "检查或下载失败。可以重试，或前往 GitHub 下载。");
            Trace.WriteLine("[Helper update] " + ex.GetType().Name + ": " + ex.Message);
            if (autoCheck) ThreadPool.QueueUserWorkItem(_ => OfferGitHub("自动更新未完成。是否前往 GitHub 下载？"));
        }
        finally { lock (Gate) busy = false; }
    }

    static string Hash(string file)
    {
        using (var sha = SHA256.Create())
        using (var input = File.OpenRead(file))
            return BitConverter.ToString(sha.ComputeHash(input)).Replace("-", "").ToLowerInvariant();
    }

    static Version FileVersion(string file)
    {
        var info = FileVersionInfo.GetVersionInfo(file);
        return new Version(info.FileMajorPart, info.FileMinorPart, info.FileBuildPart, info.FilePrivatePart);
    }

    static bool Verified(string file, string digest, Version version, long size)
    {
        return File.Exists(file) && new FileInfo(file).Length == size && Hash(file) == digest && FileVersion(file) == version;
    }

    static void FetchAsset(Uri uri, string temp, long size)
    {
        bool mirror = SecureHost(uri, MirrorHost);
        var deadline = mirror ? Stopwatch.StartNew() : null;
        Interlocked.Exchange(ref downloadedBytes, 0);
        Interlocked.Exchange(ref totalBytes, size);
        using (var response = Open(uri, true, mirror))
        {
            if (response.ContentLength >= 0 && response.ContentLength != size)
                throw new InvalidDataException("更新文件大小不符。");
            using (var input = response.GetResponseStream())
            using (var output = new FileStream(temp, FileMode.Create, FileAccess.Write, FileShare.None))
                CopyLimited(input, output, size, deadline, n => Interlocked.Exchange(ref downloadedBytes, n));
        }
    }

    static string StageRelease(Release release, string stage, bool preferMirror, Action<Uri, string, long> fetch)
    {
        bool unused;
        return StageReleaseWithPatch(release, stage, preferMirror, fetch, out unused);
    }

    static string StageReleaseWithPatch(Release release, string stage, bool preferMirror, Action<Uri, string, long> fetch, out bool usedPatch)
    {
        usedPatch = false;
        Directory.CreateDirectory(stage);
        string final = Path.Combine(stage, release.Name);
        if (Verified(final, release.Digest, release.Version, release.Size)) return final;
        if (!String.IsNullOrEmpty(release.PatchUrl) && File.Exists(Exe))
        {
            string patched = TryStagePatch(release, stage, final, preferMirror, fetch);
            if (patched != null)
            {
                usedPatch = true;
                return patched;
            }
        }
        if (preferMirror)
        {
            SetState("downloading", "正在尝试通过 GH-Proxy 下载 Helper v" + release.Version + "…");
            try { return FetchAndVerify(release, new Uri("https://" + MirrorHost + "/" + release.Url), final, fetch); }
            catch (Exception ex)
            {
                if (!(ex is WebException || ex is IOException || ex is InvalidDataException)) throw;
                Trace.WriteLine("[Helper update mirror] " + ex.GetType().Name + ": " + ex.Message);
            }
        }
        SetState("downloading", preferMirror ? "加速下载未完成，正在从 GitHub 重试…" : "正在从 GitHub 下载 Helper v" + release.Version + "…");
        return FetchAndVerify(release, new Uri(release.Url), final, fetch);
    }

    static string TryStagePatch(Release release, string stage, string final, bool preferMirror, Action<Uri, string, long> fetch)
    {
        string deltaTemp = Path.Combine(stage, release.PatchName + ".part");
        string targetTemp = final + ".patch-part";
        string sizeLabel = FormatSize(release.PatchSize);
        try
        {
            bool fetched = false;
            if (preferMirror)
            {
                SetState("downloading", "正在通过 GH-Proxy 下载增量补丁（" + sizeLabel + "）…");
                try
                {
                    fetch(new Uri("https://" + MirrorHost + "/" + release.PatchUrl), deltaTemp, release.PatchSize);
                    fetched = true;
                }
                catch (Exception ex)
                {
                    if (!(ex is WebException || ex is IOException || ex is InvalidDataException)) throw;
                    Trace.WriteLine("[Helper update patch mirror] " + ex.GetType().Name + ": " + ex.Message);
                }
            }
            if (!fetched)
            {
                SetState("downloading", preferMirror ? "加速补丁下载未完成，正在从 GitHub 重试（" + sizeLabel + "）…" : "正在从 GitHub 下载增量补丁（" + sizeLabel + "）…");
                fetch(new Uri(release.PatchUrl), deltaTemp, release.PatchSize);
            }

            if (!File.Exists(deltaTemp) || new FileInfo(deltaTemp).Length != release.PatchSize || Hash(deltaTemp) != release.PatchDigest)
                throw new InvalidDataException("增量补丁校验失败。");

            SetState("downloading", "正在应用增量补丁并校验 Helper v" + release.Version + "…");
            PayloadDelta.ApplyPatchFile(Exe, deltaTemp, targetTemp);
            if (!Verified(targetTemp, release.Digest, release.Version, release.Size))
                throw new InvalidDataException("补丁合成后的 Helper 校验失败。");

            if (File.Exists(final)) File.Replace(targetTemp, final, null);
            else File.Move(targetTemp, final);
            return final;
        }
        catch (Exception ex)
        {
            if (!(ex is WebException || ex is IOException || ex is InvalidDataException || ex is UnauthorizedAccessException)) throw;
            Trace.WriteLine("[Helper update patch fallback] " + ex.GetType().Name + ": " + ex.Message);
            return null;
        }
        finally
        {
            if (File.Exists(deltaTemp)) try { File.Delete(deltaTemp); } catch { }
            if (File.Exists(targetTemp)) try { File.Delete(targetTemp); } catch { }
        }
    }

    static bool TryApplyHotUi(Release release, bool preferMirror, Action<Uri, string, long> fetch)
    {
        string dir = HotUiFolder;
        string uiPath = Path.Combine(dir, "controller-ui.js");
        string metaPath = Path.Combine(dir, "meta.txt");
        string tempUi = uiPath + ".part";
        string tempMeta = metaPath + ".part";
        string sizeLabel = FormatSize(release.HotUiSize);
        try
        {
            Directory.CreateDirectory(dir);
            bool fetched = false;
            if (preferMirror)
            {
                SetState("downloading", "正在通过 GH-Proxy 下载前端热更新（" + sizeLabel + "）…");
                try
                {
                    fetch(new Uri("https://" + MirrorHost + "/" + release.HotUiUrl), tempUi, release.HotUiSize);
                    fetched = true;
                }
                catch (Exception ex)
                {
                    if (!(ex is WebException || ex is IOException || ex is InvalidDataException)) throw;
                    Trace.WriteLine("[Helper hot-ui mirror] " + ex.GetType().Name + ": " + ex.Message);
                }
            }
            if (!fetched)
            {
                SetState("downloading", preferMirror ? "加速热更新未完成，正在从 GitHub 重试（" + sizeLabel + "）…" : "正在从 GitHub 下载前端热更新（" + sizeLabel + "）…");
                fetch(new Uri(release.HotUiUrl), tempUi, release.HotUiSize);
            }

            if (!File.Exists(tempUi) || new FileInfo(tempUi).Length != release.HotUiSize || Hash(tempUi) != release.HotUiDigest)
                throw new InvalidDataException("前端热更新文件 SHA-256 校验失败。");

            string text = File.ReadAllText(tempUi, System.Text.Encoding.UTF8);
            if (String.IsNullOrWhiteSpace(text) || text.IndexOf("mountHelperUpdate", StringComparison.Ordinal) < 0)
                throw new InvalidDataException("前端热更新脚本结构无效。");

            if (File.Exists(uiPath)) File.Replace(tempUi, uiPath, null);
            else File.Move(tempUi, uiPath);

            File.WriteAllText(tempMeta, release.Version + "\n" + release.HotUiDigest + "\n", new System.Text.UTF8Encoding(false));
            if (File.Exists(metaPath)) File.Replace(tempMeta, metaPath, null);
            else File.Move(tempMeta, metaPath);

            lock (Gate)
            {
                hotUiLoaded = true;
                hotUiContent = text;
                hotUiVersion = release.Version;
                uiRevision++;
                state = "hot_applied";
                message = "已免重启热更新至 v" + release.Version + "（" + sizeLabel + "），界面已立即生效。";
            }
            return true;
        }
        catch (Exception ex)
        {
            if (!(ex is WebException || ex is IOException || ex is InvalidDataException || ex is UnauthorizedAccessException)) throw;
            Trace.WriteLine("[Helper hot-ui fallback] " + ex.GetType().Name + ": " + ex.Message);
            return false;
        }
        finally
        {
            if (File.Exists(tempUi)) try { File.Delete(tempUi); } catch { }
            if (File.Exists(tempMeta)) try { File.Delete(tempMeta); } catch { }
        }
    }

    static string FetchAndVerify(Release release, Uri uri, string final, Action<Uri, string, long> fetch)
    {
        string temp = final + ".part";
        try
        {
            fetch(uri, temp, release.Size);
            if (!Verified(temp, release.Digest, release.Version, release.Size)) throw new InvalidDataException("Helper 更新文件校验失败。");
            if (File.Exists(final)) File.Replace(temp, final, null);
            else File.Move(temp, final);
            return final;
        }
        finally { if (File.Exists(temp)) File.Delete(temp); }
    }

    internal static object Status()
    {
        lock (Gate)
        {
            EnsureHotUiLoaded();
            var activeVer = hotUiVersion != null && hotUiVersion > Current ? hotUiVersion : Current;
            long done = Interlocked.Read(ref downloadedBytes);
            long total = Interlocked.Read(ref totalBytes);
            int progress = state == "downloading" && total > 0 ? (int)Math.Min(100, done * 100L / total) : -1;
            return new
            {
                state, message, automatic,
                current = activeVer.ToString(),
                exeVersion = Current.ToString(),
                hotUi = hotUiVersion != null && hotUiVersion > Current,
                uiRevision,
                official = official == null ? "" : official.ToString(),
                releaseUrl, downloadSource,
                downloadedBytes = state == "downloading" ? done : 0L,
                totalBytes = state == "downloading" ? total : 0L,
                progress
            };
        }
    }

    internal static bool RequestInstall()
    {
        lock (Gate)
        {
            if (state != "ready") return false;
            requested = true;
            state = "applying";
            message = "正在退出并安装 Helper 更新…";
            return true;
        }
    }

    internal static bool CancelInstall()
    {
        lock (Gate)
        {
            if (!requested) return false;
            requested = false;
            state = "ready";
            message = "更新已下载，请手动选择重启并更新。";
            automatic = false;
            return true;
        }
    }

    internal static bool OpenRelease()
    {
        string url;
        lock (Gate) url = releaseUrl;
        try { using (Process.Start(new ProcessStartInfo(url) { UseShellExecute = true })) { } return true; }
        catch { return false; }
    }

    static string Quote(string path) { return "\"" + path + "\""; }

    internal static void Handoff()
    {
        if (!requested) return;
        try
        {
            if (!Verified(downloaded, candidate.Digest, candidate.Version, candidate.Size)) throw new InvalidDataException();
            using (var process = Process.Start(new ProcessStartInfo(downloaded,
                Worker + " " + Process.GetCurrentProcess().Id + " " + Quote(Exe) + " " + candidate.Digest + " " + candidate.Size)
                { UseShellExecute = false, CreateNoWindow = true }))
                if (process == null) throw new IOException();
        }
        catch { OfferGitHub("更新校验或启动失败，旧版仍可打开。是否前往 GitHub 下载？"); }
    }

    internal static bool IsWorker(string[] args) { return args.Length > 0 && args[0] == Worker; }

    internal static int Apply(string[] args)
    {
        try
        {
            int parent;
            long size;
            if (args.Length != 5 || !Int32.TryParse(args[1], out parent) || !Int64.TryParse(args[4], out size) ||
                !Regex.IsMatch(args[3], @"\A[0-9a-f]{64}\z") || size <= 0 || size > MaxDownload ||
                (!String.Equals(Exe, Path.Combine(StagePath(args[2], Current), FileName(Current)), StringComparison.OrdinalIgnoreCase) &&
                 // Accept the old staging location for the first upgrade from 1.0.6.x.
                 !String.Equals(Exe, Path.Combine(Folder, "v" + Current, FileName(Current)), StringComparison.OrdinalIgnoreCase)))
                throw new InvalidDataException();
            try { using (var old = Process.GetProcessById(parent)) if (!old.WaitForExit(15000)) throw new IOException(); }
            catch (ArgumentException) { /* Parent has already exited. */ }
            string original = Path.GetFullPath(args[2]);
            if (!Verified(Exe, args[3], Current, size)) throw new InvalidDataException();
            bool installed = String.Equals(Path.GetFileName(original), InstalledName, StringComparison.OrdinalIgnoreCase);
            var before = FileVersion(original);
            if (before >= Current || (!installed && !String.Equals(Path.GetFileName(original), FileName(before), StringComparison.OrdinalIgnoreCase)))
                throw new InvalidDataException();
            string target = installed ? original : Path.Combine(Path.GetDirectoryName(original), FileName(Current));
            InstallAndLaunch(Exe, Current, target, args[3], size, installed, Launch);
            return 0;
        }
        catch { OfferGitHub("无法安装 Helper 更新。可重新打开旧版，或前往 GitHub 下载。现在打开下载页吗？"); return 1; }
    }

    static void InstallAndLaunch(string source, Version version, string target, string digest, long size, bool installed, Action<string> launch)
    {
        string backup = null;
        if (!installed && File.Exists(target))
        {
            if (!Verified(target, digest, version, size)) throw new IOException();
        }
        else
        {
            string temporary = target + ".update-" + Guid.NewGuid().ToString("N");
            try
            {
                File.Copy(source, temporary);
                if (!Verified(temporary, digest, version, size)) throw new InvalidDataException();
                if (installed)
                {
                    string backups = Path.Combine(Path.GetDirectoryName(target), "Helper-backup", Guid.NewGuid().ToString("N"));
                    Directory.CreateDirectory(backups);
                    backup = Path.Combine(backups, FileName(FileVersion(target)));
                    File.Replace(temporary, target, backup);
                }
                else File.Move(temporary, target);
            }
            finally { if (File.Exists(temporary)) File.Delete(temporary); }
        }
        try { launch(target); }
        catch
        {
            if (backup != null && File.Exists(backup)) File.Replace(backup, target, null);
            throw;
        }
    }

    static void Launch(string target)
    {
        using (var process = Process.Start(new ProcessStartInfo(target) { UseShellExecute = true, WorkingDirectory = Path.GetDirectoryName(target) }))
            if (process == null) throw new IOException();
    }

    static void OfferGitHub(string text)
    {
        if (MessageBox.Show(text, "Wuwatappo Helper 更新", MessageBoxButtons.YesNo, MessageBoxIcon.Warning) != DialogResult.Yes) return;
        OpenRelease();
    }
}
