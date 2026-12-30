using System;
using System.IO;
using System.Text;
using System.Linq;
using System.Collections.Generic;
using System.Diagnostics;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Net;
using System.Net.Sockets;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using System.Security.Cryptography;
using System.ComponentModel;
[assembly: AssemblyTitle("Wuwatappo Helper")]
static class HelperHost {
#if HELPER_LITE
 static readonly bool Lite=true;
#else
 static readonly bool Lite=false;
#endif
 const int DefaultPort=48642; static int Port=DefaultPort; static volatile bool running=true; static long lastRequest=-10000; static readonly object gate=new object(); static readonly Queue<Frame> history=new Queue<Frame>(); static long sequence; static string error=""; static readonly Stopwatch clock=Stopwatch.StartNew(); static readonly Dictionary<uint,Device> devices=new Dictionary<uint,Device>();
 static readonly Lazy<string> UiModule=new Lazy<string>(()=>ReadResourceText("controller-ui.js"));
 static readonly object uiBytesLock=new object();
 static byte[] cachedUiBytes;
 static int cachedUiRev=-1;
 [DllImport("kernel32")] static extern bool SetProcessWorkingSetSize(IntPtr process,IntPtr minSize,IntPtr maxSize);
 static byte[] GetUiBytes(){
  int rev=HelperUpdate.UiRevision;
  lock(uiBytesLock){
   if(cachedUiBytes!=null&&cachedUiRev==rev)return cachedUiBytes;
   cachedUiBytes=Encoding.UTF8.GetBytes(ResourceText("controller-ui.js"));
   cachedUiRev=rev;
   return cachedUiBytes;
  }
 }
 static void TrimWorkingSetAsync(){
  ThreadPool.QueueUserWorkItem(_=>{
   try{
    Thread.Sleep(1800);
    System.Runtime.GCSettings.LargeObjectHeapCompactionMode=System.Runtime.GCLargeObjectHeapCompactionMode.CompactOnce;
    GC.Collect(2,GCCollectionMode.Forced,true);
    GC.WaitForPendingFinalizers();
    SetProcessWorkingSetSize(Process.GetCurrentProcess().Handle,(IntPtr)(-1),(IntPtr)(-1));
   }catch{}
  });
 }
 static bool CanWriteDirectory(string dir){
  try{
   if(String.IsNullOrEmpty(dir)||!Directory.Exists(dir))return false;
   string testFile=Path.Combine(dir,".wt-probe-"+Guid.NewGuid().ToString("N")+".tmp");
   using(new FileStream(testFile,FileMode.CreateNew,FileAccess.Write,FileShare.None,1,FileOptions.DeleteOnClose)){}
   return true;
  }catch{return false;}
 }
 static string ResolveRuntimeRoot(string helperData,bool isolatedProbe){
  if(isolatedProbe)return Path.Combine(helperData,"runtime");
  // Every distribution runs beside its launcher, including renamed portable files.
  string dir=Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
  string root=Path.Combine(dir,"runtime");
  if(!CanWriteDirectory(dir)||(Directory.Exists(root)&&!CanWriteDirectory(root)))
   throw new IOException("当前目录无法写入运行文件，请将 Helper 移到可写的文件夹后运行。");
  return root;
 }
#if !HELPER_LITE || HELPER_GLOBAL_LITE
 static string gameRuntime, loginProfile;
#endif
#if !HELPER_LITE
 static string gameProfile;
 static string regionFile, languageFile;
 static readonly object languageLock=new object();
 static volatile string gameLocale="zh";
 static volatile string nextRegion;
 static long regionSwitchUntil;
#endif
 static bool isGlobal=false, hasGlobal=false;
 static bool ControllerDemandActive(long now,long last){return now-last<750;}
 static JavaScriptSerializer Serializer(){return new JavaScriptSerializer { MaxJsonLength=8000000 };}
 [DllImport("kernel32",CharSet=CharSet.Unicode)] static extern bool SetDllDirectory(string path);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] [return:MarshalAs(UnmanagedType.I1)] static extern bool SDL_SetHint([MarshalAs(UnmanagedType.LPStr)]string name,[MarshalAs(UnmanagedType.LPStr)]string value);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] [return:MarshalAs(UnmanagedType.I1)] static extern bool SDL_Init(uint flags);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern void SDL_Quit();
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern int SDL_GetVersion();
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern ulong SDL_GetTicksNS();
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern IntPtr SDL_GetError();
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern void SDL_PumpEvents();
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] [return:MarshalAs(UnmanagedType.I1)] static extern bool SDL_PollEvent(IntPtr e);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern void SDL_UpdateGamepads();
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern IntPtr SDL_GetJoysticks(out int count);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern void SDL_free(IntPtr p);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] [return:MarshalAs(UnmanagedType.I1)] static extern bool SDL_IsGamepad(uint id);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern IntPtr SDL_OpenGamepad(uint id);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern IntPtr SDL_GetGamepadJoystick(IntPtr pad);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern void SDL_CloseGamepad(IntPtr pad);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern IntPtr SDL_OpenJoystick(uint id);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern void SDL_CloseJoystick(IntPtr joy);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern IntPtr SDL_GetJoystickName(IntPtr joy);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern ushort SDL_GetJoystickVendor(IntPtr joy);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern ushort SDL_GetJoystickProduct(IntPtr joy);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern int SDL_GetGamepadType(IntPtr pad);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern int SDL_GetNumJoystickButtons(IntPtr joy);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern int SDL_GetNumJoystickAxes(IntPtr joy);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern int SDL_GetNumJoystickHats(IntPtr joy);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] [return:MarshalAs(UnmanagedType.I1)] static extern bool SDL_GetGamepadButton(IntPtr pad,int button);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern short SDL_GetGamepadAxis(IntPtr pad,int axis);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] [return:MarshalAs(UnmanagedType.I1)] static extern bool SDL_GetJoystickButton(IntPtr joy,int button);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern short SDL_GetJoystickAxis(IntPtr joy,int axis);
 [DllImport("SDL3",CallingConvention=CallingConvention.Cdecl)] static extern byte SDL_GetJoystickHat(IntPtr joy,int hat);
 public class State { public uint id; public long generation; public string name,key,layout,mapping; public ushort vendor,product; public bool[] buttons; public double[] axes; public int[] hats; }
 public class Frame { public long seq,ms; public State[] devices; }
 class Device { public uint id; public long generation; public State state; public IntPtr pad,joy; public string name; public ushort vendor,product; public int buttons,axes,hats,type; }
 static long generation,lastFrameMs,tickOffset;
 static double AxisValue(short value,bool trigger){return Math.Round(trigger?Math.Max(0,(int)value)/32767.0:value<0?value/32768.0:value/32767.0,4);}
 static State Copy(State s){return new State {id=s.id,generation=s.generation,name=s.name,key=s.key,layout=s.layout,mapping=s.mapping,vendor=s.vendor,product=s.product,buttons=(bool[])s.buttons.Clone(),axes=(double[])s.axes.Clone(),hats=(int[])s.hats.Clone()};}
 // Retain digital edges from SDL's queue; reading only the final device state
 // misses a down/up pair that arrived during the same polling interval.
 static bool ApplyInput(State s,IntPtr ev){uint type=(uint)Marshal.ReadInt32(ev);bool standard=s.mapping=="standard";int index=Marshal.ReadByte(ev,20);
 if(type==(standard?0x651u:0x603u)||type==(standard?0x652u:0x604u)){if(index>=s.buttons.Length)return false;bool down=type==(standard?0x651u:0x603u);if(s.buttons[index]==down)return false;s.buttons[index]=down;return true;}
 if(type==(standard?0x650u:0x600u)){if(index<s.axes.Length)s.axes[index]=AxisValue(Marshal.ReadInt16(ev,24),standard&&index>=4);}
 if(!standard&&type==0x602&&index<s.hats.Length){int value=Marshal.ReadByte(ev,21);if(s.hats[index]==value)return false;s.hats[index]=value;return true;}return false;}
 static void Publish(long ms){var frame=new Frame {ms=Math.Max(lastFrameMs,ms),devices=devices.Values.OrderBy(d=>d.id).Select(d=>Copy(d.state)).ToArray()};lastFrameMs=frame.ms;lock(gate){frame.seq=++sequence;history.Enqueue(frame);while(history.Count>256)history.Dequeue();}}
 static long EventMs(IntPtr ev){long stamp=Marshal.ReadInt64(ev,8);return stamp>0?Math.Min(clock.ElapsedMilliseconds,Math.Max(0,stamp/1000000+tickOffset)):clock.ElapsedMilliseconds;}
 static string Utf8(IntPtr p){if(p==IntPtr.Zero)return "";int n=0;while(n<1024&&Marshal.ReadByte(p,n)!=0)n++;byte[] b=new byte[n];Marshal.Copy(p,b,0,n);return Encoding.UTF8.GetString(b);}
 static void Refresh(){int n;IntPtr list=SDL_GetJoysticks(out n);try{var seen=new HashSet<uint>();for(int i=0;i<Math.Min(n,16);i++){uint id=(uint)Marshal.ReadInt32(list,i*4);seen.Add(id);if(devices.ContainsKey(id))continue;var d=new Device {id=id,generation=++generation};if(SDL_IsGamepad(id)){d.pad=SDL_OpenGamepad(id);if(d.pad!=IntPtr.Zero){d.joy=SDL_GetGamepadJoystick(d.pad);d.type=SDL_GetGamepadType(d.pad);}}if(d.joy==IntPtr.Zero)d.joy=SDL_OpenJoystick(id);if(d.joy==IntPtr.Zero)continue;d.name=Utf8(SDL_GetJoystickName(d.joy));d.vendor=SDL_GetJoystickVendor(d.joy);d.product=SDL_GetJoystickProduct(d.joy);d.buttons=d.pad!=IntPtr.Zero?26:Math.Max(0,Math.Min(64,SDL_GetNumJoystickButtons(d.joy)));d.axes=d.pad!=IntPtr.Zero?6:Math.Max(0,Math.Min(16,SDL_GetNumJoystickAxes(d.joy)));d.hats=d.pad!=IntPtr.Zero?0:Math.Max(0,Math.Min(4,SDL_GetNumJoystickHats(d.joy)));d.state=Read(d);devices[id]=d;}
 foreach(uint id in devices.Keys.Where(id=>!seen.Contains(id)).ToArray()){Close(devices[id]);devices.Remove(id);}}finally{if(list!=IntPtr.Zero)SDL_free(list);}}
 static void Close(Device d){if(d.pad!=IntPtr.Zero)SDL_CloseGamepad(d.pad);else if(d.joy!=IntPtr.Zero)SDL_CloseJoystick(d.joy);}
 static State Read(Device d){var s=new State {id=d.id,generation=d.generation,name=d.name,vendor=d.vendor,product=d.product,key=d.vendor.ToString("x4")+":"+d.product.ToString("x4")+":"+d.name,layout=d.type>=4&&d.type<=6?"ps":d.type>=7&&d.type<=10?"nintendo":"xbox",mapping=d.pad!=IntPtr.Zero?"standard":"raw",buttons=new bool[d.buttons],axes=new double[d.axes],hats=new int[d.hats]};for(int i=0;i<s.buttons.Length;i++)s.buttons[i]=d.pad!=IntPtr.Zero?SDL_GetGamepadButton(d.pad,i):SDL_GetJoystickButton(d.joy,i);for(int i=0;i<s.axes.Length;i++){short v=d.pad!=IntPtr.Zero?SDL_GetGamepadAxis(d.pad,i):SDL_GetJoystickAxis(d.joy,i);s.axes[i]=AxisValue(v,d.pad!=IntPtr.Zero&&i>=4);}for(int i=0;i<s.hats.Length;i++)s.hats[i]=SDL_GetJoystickHat(d.joy,i);return s;}
 static bool OriginAllowed(string o){return o==""||o=="http://tauri.localhost"||o=="https://tauri.localhost"||o=="tauri://localhost"||o=="http://127.0.0.1:"+Port;}
 static bool UpdateOrigin(string o){return o=="http://tauri.localhost"||o=="https://tauri.localhost"||o=="tauri://localhost";}
 static void Serve(TcpListener listener){while(running){try{TcpClient c=listener.AcceptTcpClient();ThreadPool.QueueUserWorkItem(_=>Reply(c));}catch{if(running)Thread.Sleep(50);}}}
 static bool ServeMusicTrack(Stream stream,string route,string origin,string range){
#if HELPER_LITE
  return false;
#else
  var parts=route.Split('?')[0].Split('/');int id;
  if(parts.Length!=4||!int.TryParse(parts[3],out id))return false;
  using(var track=MusicLibrary.OpenTrack(id)){
   return track!=null&&WriteThemeAsset(stream,track.Data,track.Length,track.ContentType,origin,range);
  }
#endif
 }
 static bool ServeThemeAsset(Stream stream,string route,string origin,string range){
  var parts=route.Split('?')[0].Split('/');if(parts.Length!=4)return false;
  using(var asset=ThemePackages.OpenAsset(parts[2],parts[3])){
   return asset!=null&&WriteThemeAsset(stream,asset.Data,asset.Length,asset.ContentType,origin,range);
  }
 }
 static bool WriteThemeAsset(Stream stream,Stream asset,long length,string type,string origin,string range){
   long start=0,end=length-1;bool partial=range.StartsWith("bytes=",StringComparison.OrdinalIgnoreCase);
   if(partial){
    var parts=range.Substring(6).Split('-');
    long requested;
    if(parts.Length!=2||(!long.TryParse(parts[0],out start)&&parts[0]!="")||start<0||start>=length||
      (parts[1]!=""&&(!long.TryParse(parts[1],out end)||end<start))||(parts[0]==""&&parts[1]=="")){
     var rejected=Encoding.ASCII.GetBytes("HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */"+length+"\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
     stream.Write(rejected,0,rejected.Length);return true;
    }
    if(parts[0]==""&&long.TryParse(parts[1],out requested)){start=Math.Max(0,length-requested);end=length-1;}
    end=Math.Min(end,length-1);
   }
   long remaining=end-start+1;
   string headers=(partial?"HTTP/1.1 206 Partial Content":"HTTP/1.1 200 OK")+"\r\nContent-Type: "+type+"\r\nContent-Length: "+remaining+"\r\nAccept-Ranges: bytes\r\nCache-Control: no-store\r\nConnection: close\r\nX-Content-Type-Options: nosniff\r\n";
   if(partial)headers+="Content-Range: bytes "+start+"-"+end+"/"+length+"\r\n";
   if(origin!="")headers+="Access-Control-Allow-Origin: "+origin+"\r\nVary: Origin\r\n";
   byte[] head=Encoding.ASCII.GetBytes(headers+"\r\n");stream.Write(head,0,head.Length);
   var buffer=new byte[65536];
   if(asset.CanSeek)asset.Seek(start,SeekOrigin.Begin);
   else for(long skip=start;skip>0;){int count=asset.Read(buffer,0,(int)Math.Min(skip,buffer.Length));if(count==0)return true;skip-=count;}
   while(remaining>0){int count=asset.Read(buffer,0,(int)Math.Min(buffer.Length,remaining));if(count==0)break;stream.Write(buffer,0,count);remaining-=count;}
   return true;
 }
 static bool ReadHttpRequest(Stream stream,out string first,out Dictionary<string,string> hdrs,out string reqBody){
  first=null;hdrs=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);reqBody="";
  var buf=new MemoryStream();var tmp=new byte[4096];int headerEnd=-1;
  while(buf.Length<16384){
   int n=stream.Read(tmp,0,tmp.Length);if(n<=0)break;
   buf.Write(tmp,0,n);
   byte[] arr=buf.GetBuffer();int len=(int)buf.Length;
   for(int i=Math.Max(0,len-n-3);i<=len-4;i++){
    if(arr[i]==13&&arr[i+1]==10&&arr[i+2]==13&&arr[i+3]==10){headerEnd=i+4;break;}
   }
   if(headerEnd>=0)break;
  }
  if(headerEnd<0)return false;
  byte[] raw=buf.GetBuffer();int total=(int)buf.Length;
  string headText=Encoding.ASCII.GetString(raw,0,headerEnd-4);
  string[] lines=headText.Split(new string[]{"\r\n"},StringSplitOptions.None);
  if(lines.Length==0||lines[0].Length>2048)return false;
  first=lines[0];
  for(int i=1;i<lines.Length;i++){
   int c=lines[i].IndexOf(':');if(c<=0)continue;
   string k=lines[i].Substring(0,c).Trim(),v=lines[i].Substring(c+1).Trim();
   if(!hdrs.ContainsKey(k))hdrs[k]=v;
  }
  string clStr;int cl=0;
  if(hdrs.TryGetValue("Content-Length",out clStr))int.TryParse(clStr,out cl);
  if(cl<0||cl>524288)return false;
  if(cl>0){
   byte[] bodyBytes=new byte[cl];int already=Math.Min(cl,total-headerEnd);
   if(already>0)Buffer.BlockCopy(raw,headerEnd,bodyBytes,0,already);
   int pos=already;
   while(pos<cl){int n=stream.Read(bodyBytes,pos,cl-pos);if(n<=0)break;pos+=n;}
   reqBody=Encoding.UTF8.GetString(bodyBytes,0,pos);
  }
  return true;
 }
 static void Reply(TcpClient client){using(client){client.ReceiveTimeout=5000;client.SendTimeout=12000;try{var stream=client.GetStream();string first;Dictionary<string,string> reqHdrs;string reqBody;if(!ReadHttpRequest(stream,out first,out reqHdrs,out reqBody))return;var parts=first.Split(' ');if(parts.Length<2)return;string origin="",range="",tmpVal;if(reqHdrs.TryGetValue("Origin",out tmpVal))origin=tmpVal;if(reqHdrs.TryGetValue("Range",out tmpVal))range=tmpVal;bool updateHeader=reqHdrs.TryGetValue("X-Wuwa-Update",out tmpVal)&&tmpVal=="1";bool actionHeader=reqHdrs.TryGetValue("X-Wuwa-Action",out tmpVal)&&tmpVal=="1";int status=200;string type="application/json; charset=utf-8",body;
 if(!OriginAllowed(origin)){status=403;body="{}";}else if(parts[0]=="OPTIONS")body="{}";
 else if(!Lite&&(parts[1]=="/autostart/status"||parts[1]=="/autostart/retarget")){
  if(!UpdateOrigin(origin)||!actionHeader){status=403;body="{}";}
  else if(parts[0]=="GET"&&parts[1]=="/autostart/status")body=Serializer().Serialize(new {managed=HelperAutostart.IsManaged()});
  else if(parts[0]=="POST"&&parts[1]=="/autostart/retarget")body=Serializer().Serialize(new {accepted=HelperAutostart.Refresh(true)});
  else{status=405;body="{}";}
 }
 else if(Lite&&(!isGlobal||!parts[1].StartsWith("/region/auth/",StringComparison.Ordinal))){status=404;body="{}";}
 else if(parts[1].StartsWith("/region/",StringComparison.Ordinal)){
  if(!UpdateOrigin(origin)||!actionHeader){status=403;body="{}";}
  else body=RegionAction(parts[0],parts[1]);
 }
 else if(!Lite&&parts[0]=="GET"&&parts[1]=="/denia-blocks"){type="text/html; charset=utf-8";body=GamePage("denia-blocks.html");}
 else if(!Lite&&parts[0]=="GET"&&parts[1]=="/denia-blocks/falling"){type="text/html; charset=utf-8";body=GamePage("denia-falling.html");}
 else if(!Lite&&parts[0]=="GET"&&parts[1]=="/theme-packs")body=Serializer().Serialize(ThemePackages.Catalog());
 else if(!Lite&&parts[0]=="GET"&&parts[1].StartsWith("/theme-assets/",StringComparison.Ordinal)){
  if(ServeThemeAsset(stream,parts[1],origin,range))return;status=404;body="{}";
 }
 else if(!Lite&&parts[0]=="GET"&&parts[1].StartsWith("/music/track/",StringComparison.Ordinal)){
  if(ServeMusicTrack(stream,parts[1],origin,range))return;status=404;body="{}";
 }
 else if(!Lite&&(parts[1]=="/theme-packs/download-status"||parts[1].StartsWith("/theme-packs/download/",StringComparison.Ordinal)||parts[1].StartsWith("/theme-packs/remove/",StringComparison.Ordinal))){
  if(!UpdateOrigin(origin)||!actionHeader){status=403;body="{}";}
  else if(parts[0]=="GET"&&parts[1]=="/theme-packs/download-status")body=Serializer().Serialize(ThemePackages.DownloadStatus());
  else if(parts[0]=="POST"&&parts[1].StartsWith("/theme-packs/download/",StringComparison.Ordinal))body=Serializer().Serialize(ThemePackages.StartDownload(parts[1].Substring("/theme-packs/download/".Length)));
  else if(parts[0]=="POST"&&parts[1].StartsWith("/theme-packs/remove/",StringComparison.Ordinal))body=Serializer().Serialize(new {removed=ThemePackages.Remove(parts[1].Substring("/theme-packs/remove/".Length))});
  else{status=405;body="{}";}
 }
 else if(!Lite&&(parts[1]=="/music/list"||parts[1]=="/music/pick"||parts[1]=="/music/clear")){
#if !HELPER_LITE
  if(!UpdateOrigin(origin)||!actionHeader){status=403;body="{}";}
  else if(parts[0]=="GET"&&parts[1]=="/music/list")body=Serializer().Serialize(MusicLibrary.Catalog());
  else if(parts[0]=="POST"&&parts[1]=="/music/pick")body=Serializer().Serialize(MusicLibrary.Pick());
  else if(parts[0]=="POST"&&parts[1]=="/music/clear")body=Serializer().Serialize(MusicLibrary.Clear());
  else{status=405;body="{}";}
#else
  status=404;body="{}";
#endif
 }
 else if(!Lite&&parts[1].StartsWith("/leaderboard/",StringComparison.Ordinal)){
#if !HELPER_LITE
  if(!UpdateOrigin(origin)||!actionHeader){status=403;body="{}";}
  else body=LeaderboardClient.HandleRoute(parts[0],parts[1],reqBody);
#else
  status=404;body="{}";
#endif
 }
 else if(!Lite&&parts[1].StartsWith("/hang/",StringComparison.Ordinal)){
#if !HELPER_LITE
  if(!UpdateOrigin(origin)||!actionHeader){status=403;body="{}";}
  else body=HangBridge.HandleRoute(parts[0],parts[1],reqBody);
#else
  status=404;body="{}";
#endif
 }
 else if(!Lite&&(parts[1]=="/theme-packs/import"||parts[1]=="/denia-blocks/open"||parts[1]=="/denia-blocks/open?lang=en"||parts[1]=="/denia-blocks/open?lang=ja"||parts[1]=="/denia-blocks/open?lang=jp"||parts[1]=="/denia-blocks/open?lang=tw"||parts[1]=="/denia-blocks/open?lang=kr")){
  if(!UpdateOrigin(origin)){status=403;body="{}";}
  else if(parts[0]!="POST"||!actionHeader){status=405;body="{}";}
  else if(parts[1]=="/theme-packs/import")body=Serializer().Serialize(ThemePackages.Pick());
#if !HELPER_LITE
  else {gameLocale=NormalizeLanguage(parts[1].Substring(parts[1].LastIndexOf('=')+1))??"zh";body=Serializer().Serialize(new { accepted = OpenDeniaGame() });}
#else
  else {status=404;body="{}";}
#endif
 }
 else if(parts[0]=="GET"&&parts[1].StartsWith("/player-scroll?after=",StringComparison.Ordinal)){
  long after;
  if(!UpdateOrigin(origin)){status=403;body="{}";}
  else if(!long.TryParse(parts[1].Substring("/player-scroll?after=".Length),out after)||after<0){status=400;body="{}";}
  else body=Serializer().Serialize(MouseCapture.ScrollSnapshot(after));
 }
 else if(parts[1].StartsWith("/update/",StringComparison.Ordinal)){
 if(!UpdateOrigin(origin)){status=403;body="{}";}
 else if(parts[0]=="GET"&&parts[1]=="/update/status")body=Serializer().Serialize(HelperUpdate.Status());
 else if(parts[0]=="POST"&&updateHeader){bool accepted;
 switch(parts[1]){case "/update/check":accepted=HelperUpdate.Start(false);break;case "/update/install":accepted=HelperUpdate.RequestInstall();break;case "/update/cancel":accepted=HelperUpdate.CancelInstall();break;case "/update/release":accepted=HelperUpdate.OpenRelease();break;case "/update/source/github":accepted=HelperUpdate.SetDownloadSource("github");break;case "/update/source/gh-proxy":accepted=HelperUpdate.SetDownloadSource("gh-proxy");break;default:accepted=false;status=404;break;}
 body=Serializer().Serialize(new {accepted});}else{status=405;body="{}";}}
 else if(parts[0]!="GET"){status=405;body="{}";}else if(parts[1].Split('?')[0]=="/ui.js"){byte[] uiBytes=GetUiBytes();string uiHeaders="HTTP/1.1 200 Response\r\nContent-Type: text/javascript; charset=utf-8\r\nContent-Length: "+uiBytes.Length+"\r\nCache-Control: no-store\r\nConnection: close\r\nX-Content-Type-Options: nosniff\r\n";if(OriginAllowed(origin)&&origin!="")uiHeaders+="Access-Control-Allow-Origin: "+origin+"\r\nVary: Origin\r\nAccess-Control-Allow-Methods: GET, "+(UpdateOrigin(origin)?"POST, ":"")+"OPTIONS\r\n"+(UpdateOrigin(origin)?"Access-Control-Allow-Headers: Content-Type, X-Wuwa-Update, X-Wuwa-Action, Range\r\n":"Access-Control-Allow-Headers: Range\r\n")+"Access-Control-Allow-Private-Network: true\r\n";byte[] uiHead=Encoding.ASCII.GetBytes(uiHeaders+"\r\n");stream.Write(uiHead,0,uiHead.Length);stream.Write(uiBytes,0,uiBytes.Length);return;}else if(parts[1].StartsWith("/mouse?after=")){long after;if(!long.TryParse(parts[1].Substring(13),out after)){status=400;body="{}";}else body=Serializer().Serialize(MouseCapture.Snapshot(after));}else if(parts[1]=="/health")body=Serializer().Serialize(new {version=HelperUpdate.Current.ToString(),protocol=1,backend="SDL3",error=error});else if(parts[1].StartsWith("/state?after=")){long after;if(!long.TryParse(parts[1].Substring(13),out after)){status=400;body="{}";}else{Interlocked.Exchange(ref lastRequest,clock.ElapsedMilliseconds);lock(gate){body=Serializer().Serialize(new {protocol=1,seq=sequence,ms=clock.ElapsedMilliseconds,error=error,gap=history.Count>0&&after>0&&after<history.Peek().seq-1,frames=history.Where(f=>f.seq>after).ToArray()});}}}else{status=404;body="{}";}
 byte[] bytes=Encoding.UTF8.GetBytes(body);string headers="HTTP/1.1 "+status+" Response\r\nContent-Type: "+type+"\r\nContent-Length: "+bytes.Length+"\r\nCache-Control: no-store\r\nConnection: close\r\nX-Content-Type-Options: nosniff\r\n";
 if(status==200&&type.StartsWith("text/html",StringComparison.Ordinal))headers+="X-Frame-Options: DENY\r\n";
 if(OriginAllowed(origin)&&origin!="")headers+="Access-Control-Allow-Origin: "+origin+"\r\nVary: Origin\r\nAccess-Control-Allow-Methods: GET, "+(UpdateOrigin(origin)?"POST, ":"")+"OPTIONS\r\n"+(UpdateOrigin(origin)?"Access-Control-Allow-Headers: Content-Type, X-Wuwa-Update, X-Wuwa-Action, Range\r\n":"Access-Control-Allow-Headers: Range\r\n")+"Access-Control-Allow-Private-Network: true\r\n";byte[] head=Encoding.ASCII.GetBytes(headers+"\r\n");stream.Write(head,0,head.Length);stream.Write(bytes,0,bytes.Length);}catch{}}}
 static string GamePage(string resource){
  string page=ResourceText(resource);
#if HELPER_LITE
  return page;
#else
  string htmlLang=gameLocale=="tw"?"zh-TW":gameLocale=="kr"?"ko":gameLocale=="en"?"en":(gameLocale=="jp"?"ja":"zh-CN");
  return htmlLang=="zh-CN"?page:page.Replace("<html lang=\"zh-CN\">","<html lang=\""+htmlLang+"\">");
#endif
 }
 static bool OpenDeniaGame(){
#if HELPER_LITE
  return false;
#else
  return gameRuntime!=null&&ThemePackages.HasEffect("denia","blocks")&&DeniaGameWindow.Show(
   "http://127.0.0.1:"+Port+"/denia-blocks",gameProfile,()=>Extract("WebView2Loader.dll",gameRuntime),gameLocale);
#endif
 }
 static string NormalizeLanguage(string value){
  switch(value){
   case "ja":return "jp";
   case "ko":return "kr";
   case "zh-Hant":case "zh-TW":return "tw";
   case "zh":case "jp":case "en":case "kr":case "tw":return value;
   default:return null;
  }
 }
 static string RegionAction(string method,string path){
#if HELPER_LITE && !HELPER_GLOBAL_LITE
  return "{}";
#else
  var fields=path.Split('/');
#if !HELPER_LITE
  if(fields[2]=="language"&&!String.IsNullOrEmpty(languageFile)){
   lock(languageLock){
    try {
     if(method=="GET"&&fields.Length==3){
      string locale=File.Exists(languageFile)?File.ReadAllText(languageFile).Trim():null;
      return Serializer().Serialize(new {locale=NormalizeLanguage(locale)});
     }
     if(method=="POST"&&fields.Length==4&&NormalizeLanguage(fields[3])!=null){
      string normalized=NormalizeLanguage(fields[3]);
      string staged=languageFile+".tmp";
      File.WriteAllText(staged,normalized);
      if(File.Exists(languageFile))File.Replace(staged,languageFile,null);
      else File.Move(staged,languageFile);
      return "{\"accepted\":true}";
     }
    }catch(IOException){}catch(UnauthorizedAccessException){}
   }
   return "{\"accepted\":false}";
  }
  if(method=="POST"&&fields.Length==4&&fields[2]=="switch"){
   bool allowed=!String.IsNullOrEmpty(regionFile)&&hasGlobal;
   if(allowed&&(fields[3]=="cn"||fields[3]=="global"||fields[3]=="cancel")){
    Interlocked.Exchange(ref regionSwitchUntil,clock.ElapsedMilliseconds+25000);
    nextRegion=fields[3]=="cancel"?null:fields[3];
    return "{\"accepted\":true}";
   }
  }
#endif
  if(isGlobal&&fields.Length>=5&&fields[2]=="auth"){
   if(method=="POST"&&fields.Length==6&&fields[3]=="open")
    return Serializer().Serialize(new {accepted=GlobalSignInWindow.Open(fields[4],NormalizeLanguage(fields[5]),loginProfile,()=>Extract("WebView2Loader.dll",gameRuntime))});
   if(method=="GET"&&fields.Length==5&&fields[3]=="result")
    return Serializer().Serialize(GlobalSignInWindow.Poll(fields[4]));
  }
  return "{\"accepted\":false}";
#endif
 }
 static Assembly ResolveGameAssembly(object sender,ResolveEventArgs args){
#if HELPER_LITE && !HELPER_GLOBAL_LITE
  return null;
#else
  string name=new AssemblyName(args.Name).Name;
  if(gameRuntime==null||name!="Microsoft.Web.WebView2.Core"&&name!="Microsoft.Web.WebView2.WinForms")return null;
  return Assembly.LoadFrom(Extract(name+".dll",gameRuntime));
#endif
 }
 static string ReadResourceText(string name){using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(name))using(var r=new StreamReader(s,Encoding.UTF8))return r.ReadToEnd();}
 static string ResourceText(string name){return name=="controller-ui.js"?(HelperUpdate.HotUiContent??UiModule.Value):ReadResourceText(name);}
 const string GlobalDeltaResource="global/WuwaTappo.delta";
 static bool HasGlobalResource(){var asm=Assembly.GetExecutingAssembly();return asm.GetManifestResourceInfo(GlobalDeltaResource)!=null||asm.GetManifestResourceInfo("global/WuwaTappo.exe")!=null;}
 static string ExtractPayload(bool global,string folder){
  var asm=Assembly.GetExecutingAssembly();
  if(asm.GetManifestResourceInfo(GlobalDeltaResource)!=null){
   if(global)return PayloadDelta.Extract(asm,"WuwaTappo.exe",GlobalDeltaResource,folder,"WuwaTappo.exe");
   string cached=Path.Combine(folder,"WuwaTappo.exe");
   if(PayloadDelta.MatchesBase(asm,GlobalDeltaResource,cached))return cached;
  }
  return Extract(global?"global/WuwaTappo.exe":"WuwaTappo.exe",folder,"WuwaTappo.exe");
 }
 static string Extract(string name,string folder,string filename=null){
  var asm=Assembly.GetExecutingAssembly();
  string compressed=PayloadDelta.TryExtractCompressed(asm,name,folder,filename);
  if(compressed!=null)return compressed;
  string path=Path.Combine(folder,filename??name);using(var source=asm.GetManifestResourceStream(name)){
  if(source==null)throw new InvalidOperationException("Missing embedded resource: "+name);
  if(File.Exists(path)&&new FileInfo(path).Length==source.Length){using(var h=SHA256.Create())using(var existing=File.OpenRead(path)){if(h.ComputeHash(existing).SequenceEqual(h.ComputeHash(source)))return path;}}
  // Stream the embedded payload; whole-file arrays otherwise leave hundreds of
  // megabytes in the launcher's large object heap after a cached startup.
  source.Position=0;string temp=path+"."+Process.GetCurrentProcess().Id+".tmp";
  try{using(var target=new FileStream(temp,FileMode.Create,FileAccess.Write,FileShare.None))source.CopyTo(target,81920);if(File.Exists(path))File.Delete(path);File.Move(temp,path);return path;}
  finally{if(File.Exists(temp))File.Delete(temp);}}}
 // The upstream payload requests requireAdministrator. ShellExecute lets Windows
 // request consent instead of CreateProcess immediately failing with error 740.
 static ProcessStartInfo ChildStartInfo(string payload,string folder){return new ProcessStartInfo(payload){WorkingDirectory=folder,UseShellExecute=true};}
 static Process StartDesktop(string payload,string folder,string helperData){
  if(!isGlobal)return Process.Start(ChildStartInfo(payload,folder));
  const string key="WEBVIEW2_USER_DATA_FOLDER";
  string original=Environment.GetEnvironmentVariable(key);
  var profile=Path.Combine(helperData,"global-profile");
  Directory.CreateDirectory(profile);
  try{
   Environment.SetEnvironmentVariable(key,profile);
   return Process.Start(ChildStartInfo(payload,folder));
  }finally{Environment.SetEnvironmentVariable(key,original);}
 }
 static bool ElevationCancelled(Win32Exception ex){return ex.NativeErrorCode==1223;}
 static bool KeepAliveAfterExit(bool hasPet,long now,ref long missingSince){if(hasPet){missingSince=-1;return true;}if(missingSince<0)missingSince=now;return now-missingSince<3000;}
 static bool PetAlive(ref Process child,ref long missingSince,ref long nextScan){long now=clock.ElapsedMilliseconds;if(child!=null&&!child.HasExited)return KeepAliveAfterExit(true,now,ref missingSince);if(now>=nextScan){nextScan=now+250;foreach(var candidate in Process.GetProcessesByName("WuwaTappo")){try{if(!candidate.HasExited){if(child!=null)child.Dispose();child=candidate;return KeepAliveAfterExit(true,now,ref missingSince);}}catch{}candidate.Dispose();}}return KeepAliveAfterExit(false,now,ref missingSince);}
 [STAThread] static int Main(string[] args){
 if(!Lite&&HelperUpdate.IsWorker(args))return HelperUpdate.Apply(args);
 if(!Lite&&args.Length==1&&args[0]==HelperAutostart.Worker)return HelperAutostart.Refresh(false)?0:1;
 int result=RunDesktop(args);
 if(result==73){
  try{Process.Start(ChildStartInfo(Assembly.GetExecutingAssembly().Location,AppDomain.CurrentDomain.BaseDirectory));return 0;}
  catch(Win32Exception error){MessageBox.Show(error.Message,"Wuwatappo Helper");return 1;}
 }
 return result;
 }
 static int RunDesktop(string[] args){
 bool probe=args.Contains("--probe");
 int probeProfile=Array.IndexOf(args,"--probe-profile");
 bool isolatedProbe=probe&&probeProfile>=0&&probeProfile+1<args.Length;
 int probePort=Array.IndexOf(args,"--probe-port");
 if(isolatedProbe&&probePort>=0){
  int candidate;
  if(probePort+1>=args.Length||!int.TryParse(args[probePort+1],out candidate)||candidate<1024||candidate>65535)return 1;
  Port=candidate;
 }
 string mutexName="Local\\WuwatappoHelperControllerHostV1"+(Port==DefaultPort?"":"-probe-"+Port);
 bool created;using(var mutex=new Mutex(true,mutexName,out created)){if(!created){if(!probe)MessageBox.Show("请先退出正在运行的 Helper（包括托盘进程）再启动新版。","Wuwatappo Helper");return 2;}if(!probe&&Process.GetProcessesByName("WuwaTappo").Length>0){MessageBox.Show("检测到桌宠已经运行（可能来自开机启动或旧版）。请先从托盘完全退出桌宠，再运行带版本号的 Helper，否则本地辅助服务无法正确启动。","Wuwatappo Helper");return 2;}TcpListener listener=null;Process child=null;IntPtr ev=IntPtr.Zero;bool initialized=false;try{
 string helperData=isolatedProbe?Path.GetFullPath(args[probeProfile+1]):Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Wuwatappo_Helper");
 hasGlobal=!Lite&&HasGlobalResource();
#if !HELPER_LITE
 regionFile=Path.Combine(helperData,"region.txt");
 languageFile=Path.Combine(helperData,"language.txt");
 isGlobal=hasGlobal&&File.Exists(regionFile)&&File.ReadAllText(regionFile).Trim()=="global";
 HelperUpdate.GlobalRegion=isGlobal;
#elif HELPER_GLOBAL_LITE
 isGlobal=true;
#endif
#if !HELPER_LITE || HELPER_GLOBAL_LITE
 loginProfile=Path.Combine(helperData,"global-sign-in");
#endif
 string runtimeId=ResourceText("runtime-id").Trim();
 string runtimeRoot=ResolveRuntimeRoot(helperData,isolatedProbe);
 string folder=Path.Combine(runtimeRoot,runtimeId+(isGlobal?"-global":""));Directory.CreateDirectory(folder);
 string payload=ExtractPayload(isGlobal&&!Lite,folder);if(!Lite){
 Extract("SDL3.dll",folder);Extract("SDL3-LICENSE.txt",folder);SetDllDirectory(folder);
 ThemePackages.Initialize(Path.Combine(helperData,"themes"));
#if !HELPER_LITE
 MusicLibrary.Initialize(helperData);
 LeaderboardClient.Initialize(helperData,HelperUpdate.Current.ToString());
 HangBridge.Initialize(helperData,isGlobal);
 gameProfile=Path.Combine(helperData,"denia-game");
#endif
 ev=Marshal.AllocHGlobal(256);
 }
#if !HELPER_LITE || HELPER_GLOBAL_LITE
 gameRuntime=folder;
 AppDomain.CurrentDomain.AssemblyResolve+=ResolveGameAssembly;
 listener=new TcpListener(IPAddress.Loopback,Port);listener.Start();var server=new Thread(()=>Serve(listener));server.IsBackground=true;server.Start();
#endif
 if(!probe){if(!Lite){HelperUpdate.Start(true);MouseCapture.Start();}
 child=StartDesktop(payload,folder,helperData);
 if(child!=null){
#if !HELPER_LITE
  if(!Lite)ThreadPool.QueueUserWorkItem(_=>HangBridge.NotifyDesktopStart());
#endif
  CacheCleanup.StartAsync(helperData,runtimeId,HelperUpdate.Current,runtimeRoot);
  TrimWorkingSetAsync();
  if(!Lite&&!args.Contains(HelperAutostart.LaunchArgument))
   ThreadPool.QueueUserWorkItem(_=>HelperAutostart.Refresh(true));
 }
 if(child==null)throw new InvalidOperationException("Windows 未返回桌宠进程，请退出旧版后重试。");}long refreshAt=0,probeEnd=clock.ElapsedMilliseconds+60000;
 long missingSince=-1,nextScan=0,retryAt=0;while(running&&(probe?clock.ElapsedMilliseconds<probeEnd:PetAlive(ref child,ref missingSince,ref nextScan))){long now=clock.ElapsedMilliseconds;bool active=!Lite&&ControllerDemandActive(now,Interlocked.Read(ref lastRequest));
 if(active&&!initialized&&now>=retryAt){SDL_SetHint("SDL_JOYSTICK_ALLOW_BACKGROUND_EVENTS","1");SDL_SetHint("SDL_JOYSTICK_HIDAPI","1");initialized=SDL_Init(0x2000);retryAt=now+5000;if(!initialized)error=Utf8(SDL_GetError());else{error="";retryAt=0;tickOffset=now-(long)(SDL_GetTicksNS()/1000000);refreshAt=now-750;}}
 if(!active&&initialized){foreach(var d in devices.Values)Close(d);devices.Clear();SDL_Quit();initialized=false;lock(gate){history.Clear();}}
 if(initialized&&active){SDL_PumpEvents();if(now-refreshAt>=750){Refresh();refreshAt=now;}
 int drained=0;for(;drained<256&&SDL_PollEvent(ev);drained++){uint type=(uint)Marshal.ReadInt32(ev),id=(uint)Marshal.ReadInt32(ev,16);long at=EventMs(ev);Device device;
 if(type==0x606||type==0x654){if(devices.TryGetValue(id,out device)){Close(device);devices.Remove(id);if(active)Publish(at);}continue;}
 if(type==0x605||type==0x653||type==0x655){if(type==0x655&&devices.TryGetValue(id,out device)){Close(device);devices.Remove(id);if(active)Publish(at);}Refresh();if(active)Publish(at);continue;}
 if(devices.TryGetValue(id,out device)&&ApplyInput(device.state,ev)&&active)Publish(at);}
 if(drained<256){foreach(var device in devices.Values)device.state=Read(device);Publish(clock.ElapsedMilliseconds);}}Thread.Sleep(active?16:300);}
#if !HELPER_LITE
 string selected=nextRegion;
 if(!probe&&selected!=null&&clock.ElapsedMilliseconds<=Interlocked.Read(ref regionSwitchUntil)&&(selected=="global")!=isGlobal){
  string staged=regionFile+".tmp";
  File.WriteAllText(staged,selected);
  if(File.Exists(regionFile))File.Replace(staged,regionFile,null);
  else File.Move(staged,regionFile);
  return 73;
 }
#endif
 if(!probe&&!Lite){
#if !HELPER_LITE
 if(!HelperUpdate.IsRestarting) HangBridge.NotifyDesktopExit();
#endif
 HelperUpdate.Handoff();}return 0;
 }catch(Win32Exception ex){if(ElevationCancelled(ex)){if(!args.Contains("--probe"))MessageBox.Show("已取消 Windows 权限确认，桌宠未启动。需要使用时，请重新运行 Helper 并确认系统提示。","Wuwatappo Helper");return 3;}if(args.Contains("--probe")){Console.Error.WriteLine(ex.Message);return 1;}MessageBox.Show("启动失败："+ex.Message,"Wuwatappo Helper");return 1;}catch(Exception ex){if(args.Contains("--probe")){Console.Error.WriteLine(ex.Message);return 1;}MessageBox.Show("启动失败："+ex.Message,"Wuwatappo Helper");return 1;}finally{running=false;
 if(!Lite)MouseCapture.Stop();if(listener!=null)listener.Stop();foreach(var d in devices.Values)Close(d);if(ev!=IntPtr.Zero)Marshal.FreeHGlobal(ev);if(initialized)SDL_Quit();}}}
}
