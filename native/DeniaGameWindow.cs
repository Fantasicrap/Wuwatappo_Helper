using System;
using System.Drawing;
using System.IO;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class DeniaGameWindow
{
    const string Title = "拉海洛方块";
    static readonly object Gate = new object();
    static Form window;
    static bool starting;

    static string WindowTitle(string locale)
    {
        return locale == "tw" ? "拉海洛方塊" : locale == "kr" ? "라하이 로이 블록" : locale == "en" ? "Lahai-Roi Blocks" : (locale == "jp" || locale == "ja" ? "ラハイロイ・ブロック" : Title);
    }

    internal static bool Show(string address, string profile, Action prepare, string locale)
    {
        lock (Gate)
        {
            if (starting) return true;
            if (window != null && !window.IsDisposed)
            {
                var existing = window;
                try
                {
                    existing.BeginInvoke((Action)(() => Activate(existing)));
                    return true;
                }
                catch (InvalidOperationException) { window = null; }
            }
            starting = true;
            var thread = new Thread(() => Run(address, profile, prepare, locale));
            thread.IsBackground = true;
            thread.SetApartmentState(ApartmentState.STA);
            thread.Start();
            return true;
        }
    }

    static void Activate(Form form)
    {
        if (form.WindowState == FormWindowState.Minimized) form.WindowState = FormWindowState.Normal;
        form.Activate();
        var web = form.ActiveControl;
        if (web != null) web.Focus();
    }

    // Keep preparation outside the method which JIT-compiles WebView2 references.
    static void Run(string address, string profile, Action prepare, string locale)
    {
        try
        {
            prepare();
            RunWebView(address, profile, locale);
        }
        catch (Exception error)
        {
            string openErr = locale == "tw" ? "無法開啟小遊戲視窗。請檢查 Microsoft Edge WebView2 Runtime。\n" : locale == "kr" ? "미니 게임을 열 수 없습니다. Microsoft Edge WebView2 Runtime을 확인해 주세요.\n" : locale == "en"
                ? "Could not open the game. Check the Microsoft Edge WebView2 Runtime.\n"
                : (locale == "jp" || locale == "ja"
                    ? "ミニゲームウィンドウを開けませんでした。Microsoft Edge WebView2 Runtime をご確認ください。\n"
                    : "无法打开小游戏窗口。请检查 Microsoft Edge WebView2 Runtime。\n");
            MessageBox.Show(openErr + error.Message,
                WindowTitle(locale), MessageBoxButtons.OK, MessageBoxIcon.Information);
        }
        finally
        {
            lock (Gate) { window = null; starting = false; }
        }
    }

    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void RunWebView(string address, string profile, string locale)
    {
        var bounds = Screen.FromPoint(Cursor.Position).WorkingArea;
        using (var form = new Form
        {
            Text = WindowTitle(locale), AutoScaleMode = AutoScaleMode.Dpi, MinimumSize = new Size(370, 465),
            ClientSize = new Size(Math.Min(585, bounds.Width - 36), Math.Min(750, bounds.Height - 70)),
            StartPosition = FormStartPosition.Manual, BackColor = Color.FromArgb(242, 235, 247)
        })
        {
            form.Location = new Point(bounds.Left + (bounds.Width - form.Width) / 2,
                bounds.Top + Math.Max(0, (bounds.Height - form.Height) / 2));
            var web = new WebView2 { Dock = DockStyle.Fill };
            form.Controls.Add(web);
            form.HandleCreated += (sender, args) =>
            {
                lock (Gate) { window = form; starting = false; }
            };
            form.Shown += async (sender, args) =>
            {
                try
                {
                    Directory.CreateDirectory(profile);
                    var environment = await CoreWebView2Environment.CreateAsync(null, profile);
                    if (form.IsDisposed) return;
                    await web.EnsureCoreWebView2Async(environment);
                    if (form.IsDisposed) return;
                    var core = web.CoreWebView2;
                    core.Settings.AreDefaultContextMenusEnabled = false;
                    core.Settings.AreDevToolsEnabled = false;
                    core.Settings.AreHostObjectsAllowed = false;
                    core.Settings.AreBrowserAcceleratorKeysEnabled = false;
                    var fallingAddress = address + "/falling";
                    core.NavigationStarting += (source, e) => e.Cancel =
                        !String.Equals(e.Uri, address, StringComparison.Ordinal) &&
                        !String.Equals(e.Uri, fallingAddress, StringComparison.Ordinal);
                    core.NewWindowRequested += (source, e) => e.Handled = true;
                    core.NavigationCompleted += (source, e) =>
                    {
                        if (e.IsSuccess && form.ContainsFocus) web.Focus();
                    };
                    core.Navigate(address);
                }
                catch (Exception error)
                {
                    if (form.IsDisposed) return;
                    string loadErr = locale == "tw" ? "無法載入本機小遊戲。\n" : locale == "kr" ? "로컬 미니 게임을 불러올 수 없습니다.\n" : locale == "en"
                        ? "Could not load the local game.\n"
                        : (locale == "jp" || locale == "ja"
                            ? "ローカルミニゲームを読み込めませんでした。\n"
                            : "无法加载本地小游戏。\n");
                    MessageBox.Show(form, loadErr + error.Message, form.Text,
                        MessageBoxButtons.OK, MessageBoxIcon.Information);
                    form.Close();
                }
            };
            Application.Run(form);
        }
    }
}
