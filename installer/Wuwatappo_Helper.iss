#ifndef SourceDir
  #define SourceDir "..\dist"
#endif
#ifndef OutputDir
  #define OutputDir "..\dist"
#endif
#ifndef AppVersion
  #define AppVersion "1.0.7.1"
#endif

[Setup]
AppId={{72710F2E-C20B-4D14-B98A-12E592DD3315}
AppName=Wuwatappo_Helper
AppVersion={#AppVersion}
AppPublisher=Fantasicrap
AppPublisherURL=https://github.com/Fantasicrap/Wuwatappo_Helper
AppSupportURL=https://github.com/Fantasicrap/Wuwatappo_Helper/issues
DefaultDirName={localappdata}\Programs\Wuwatappo_Helper
DefaultGroupName=Wuwatappo_Helper
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
DisableProgramGroupPage=yes
DisableDirPage=no
WizardStyle=modern
Compression=lzma2
SolidCompression=yes
OutputDir={#OutputDir}
OutputBaseFilename=Wuwatappo_Helper-{#AppVersion}-Setup
SetupIconFile={#SourceDir}\host-build\application.ico
UninstallDisplayIcon={app}\Wuwatappo_Helper.exe
LicenseFile=..\DISCLAIMER.txt
SetupLogging=yes
CloseApplications=no
RestartApplications=no
Uninstallable=not IsPackageTest
CreateUninstallRegKey=not IsPackageTest

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "创建桌面快捷方式"; Flags: unchecked; Check: not IsPackageTest

[Files]
Source: "{#SourceDir}\Wuwatappo_Helper-{#AppVersion}.exe"; DestDir: "{app}"; DestName: "Wuwatappo_Helper.exe"; Flags: ignoreversion
Source: "..\README.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\CHANGELOG.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\docs\i18n\README.en.md"; DestDir: "{app}\docs\i18n"; Flags: ignoreversion
Source: "..\docs\i18n\README.ja.md"; DestDir: "{app}\docs\i18n"; Flags: ignoreversion
Source: "..\docs\i18n\README.ko.md"; DestDir: "{app}\docs\i18n"; Flags: ignoreversion
Source: "..\docs\i18n\README.zh-TW.md"; DestDir: "{app}\docs\i18n"; Flags: ignoreversion
Source: "..\docs\guides\使用说明.md"; DestDir: "{app}\docs\guides"; Flags: ignoreversion
Source: "..\docs\guides\手柄使用说明.md"; DestDir: "{app}\docs\guides"; Flags: ignoreversion
Source: "..\docs\guides\图鉴试装.md"; DestDir: "{app}\docs\guides"; Flags: ignoreversion
Source: "..\docs\guides\主题.md"; DestDir: "{app}\docs\guides"; Flags: ignoreversion
Source: "..\docs\guides\联机位置记忆.md"; DestDir: "{app}\docs\guides"; Flags: ignoreversion
Source: "..\docs\guides\库存稀有度.md"; DestDir: "{app}\docs\guides"; Flags: ignoreversion
Source: "..\docs\guides\i弗TV.md"; DestDir: "{app}\docs\guides"; Flags: ignoreversion
Source: "..\DISCLAIMER.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\THIRD_PARTY_NOTICES.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\licenses\SDL3-LICENSE.txt"; DestDir: "{app}\licenses"; Flags: ignoreversion

[Icons]
Name: "{group}\Wuwatappo_Helper"; Filename: "{app}\Wuwatappo_Helper.exe"; Check: not IsPackageTest
Name: "{autodesktop}\Wuwatappo_Helper"; Filename: "{app}\Wuwatappo_Helper.exe"; Tasks: desktopicon; Check: not IsPackageTest

[Run]
Filename: "{app}\Wuwatappo_Helper.exe"; Description: "运行 Wuwatappo_Helper"; Flags: nowait postinstall skipifsilent unchecked

[Code]
function IsPackageTest: Boolean;
begin
  Result := ExpandConstant('{param:PACKAGE_TEST|0}') = '1';
end;

function QueryRunningPets: Variant;
var Locator, Service: Variant;
begin
  Locator := CreateOleObject('WbemScripting.SWbemLocator');
  Service := Locator.ConnectServer('.', 'root\cimv2');
  Result := Service.ExecQuery('SELECT ProcessId, Name FROM Win32_Process WHERE (Name LIKE "Wuwatappo_Helper%.exe" AND NOT Name LIKE "%Setup%") OR Name="WuwaTappo.exe"');
end;

function PetIsRunning: Boolean;
var Processes: Variant;
begin
  Processes := QueryRunningPets;
  Result := Processes.Count > 0;
end;

procedure KillMatchingPets(ForceKill: Boolean);
var Processes, Proc: Variant;
    I, Pid, ResultCode: Integer;
    TaskKill, Args: String;
begin
  TaskKill := ExpandConstant('{sys}\taskkill.exe');
  Processes := QueryRunningPets;
  for I := 0 to Processes.Count - 1 do begin
    Proc := Processes.ItemIndex(I);
    Pid := Proc.ProcessId;
    if ForceKill then
      Args := '/F /T /PID ' + IntToStr(Pid)
    else
      Args := '/PID ' + IntToStr(Pid);
    Exec(TaskKill, Args, '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
  end;
end;

function StopRunningPets(PromptText: String; Interactive: Boolean): Boolean;
var Attempts: Integer;
begin
  Result := True;
  try
    if not PetIsRunning then exit;
    if Interactive and (PromptText <> '') then begin
      if MsgBox(PromptText, mbConfirmation, MB_YESNO) <> IDYES then begin
        Result := False;
        exit;
      end;
    end;
    // Step 1: Try graceful termination by exact PID first
    KillMatchingPets(False);
    for Attempts := 1 to 2 do begin
      if not PetIsRunning then exit;
      Sleep(600);
    end;
    // Step 2: Force-kill hidden host and tray-resident child processes by exact PID
    KillMatchingPets(True);
    for Attempts := 1 to 5 do begin
      if not PetIsRunning then exit;
      Sleep(500);
    end;
    if Interactive then
      MsgBox('无法自动关闭正在运行的桌宠进程。请从托盘或任务管理器结束后重试。', mbError, MB_OK);
    Result := False;
  except
    if Interactive then
      MsgBox('无法检查程序运行状态。请先手动退出桌宠后重试。', mbError, MB_OK);
    Result := False;
  end;
end;

function InitializeSetup: Boolean;
begin
  if IsPackageTest then begin
    Result := True;
    exit;
  end;
  Result := StopRunningPets('检测到 Wuwatappo Helper 或 WuwaTappo 正在运行。安装前需要关闭旧进程，是否现在自动关闭？', not WizardSilent);
end;

function InitializeUninstall: Boolean;
begin
  Result := True;
  try
    if not PetIsRunning then exit;
    Result := StopRunningPets('检测到 Wuwatappo Helper 或 WuwaTappo 正在运行。卸载前需要先结束进程，是否现在自动关闭？', not UninstallSilent);
  except
    Result := True;
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var ResultCode: Integer;
    AppDir, HelperData: String;
begin
  if CurUninstallStep <> usPostUninstall then exit;
  AppDir := ExpandConstant('{app}');
  HelperData := ExpandConstant('{localappdata}\Wuwatappo_Helper');
  // Clean extracted runtime binaries, update staging, and installer backups
  DelTree(AppDir + '\runtime', True, True, True);
  DelTree(AppDir + '\Helper-backup', True, True, True);
  DelTree(HelperData + '\runtime', True, True, True);
  DelTree(HelperData + '\update', True, True, True);
  // Best-effort cleanup of non-elevated autostart task if managed
  Exec(ExpandConstant('{sys}\schtasks.exe'), '/Delete /TN "\WuwaTappo\ElevatedAutostart" /F', '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
  RemoveDir(AppDir);
end;
