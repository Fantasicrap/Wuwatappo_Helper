const __wtLocale = (() => {
 const key = 'wuwatappo-locale';
 const endpoint = __WT_LOCALE_ENDPOINT__;
 const parseTable = raw => new Map(String(raw || '').split('\n').filter(Boolean).map(row => {
  const divider = row.indexOf('|');
  return divider > 0 ? [row.slice(0, divider).trim(), row.slice(divider + 1).trim()] : ['', ''];
 }).filter(([k]) => k));
 const rawByLocale = {
  tw: __WT_LOCALE_MESSAGES_TW__,
  kr: __WT_LOCALE_MESSAGES_KR__,
  en: __WT_LOCALE_MESSAGES__,
  jp: __WT_LOCALE_MESSAGES_JP__
 };
 const tables = {};
 function getTable(lang) {
  return tables[lang] || (rawByLocale[lang] ? (tables[lang] = parseTable(rawByLocale[lang])) : null);
 }
 const formatsByLocale = {
  en: [
   [/^缚誓之核 (\d+\/5)(?: · (.*))?$/, (_, count, status) => 'Oathbound Core ' + count + (status ? ' · ' + translate(status, 'en') : '')],
   [/^自动 (\d+)s$/, (_, seconds) => 'Auto ' + seconds + 's'],
   [/^未识别稀有度 (\d+) 件，未计入饼图$/, (_, n) => n + ' items with unknown rarity were excluded from the chart'],
   [/^有 (\d+) 个素材未加载，请重试$/, (_, n) => n + ' assets failed to load. Try again.'],
   [/^暂无已拥有的(.+)$/, (_, name) => 'No owned ' + translate(name, 'en').toLowerCase()],
   [/^(.+)（续）$/, (_, name) => translate(name, 'en') + ' (continued)'],
   [/^(吹泡泡|泡泡) · (\d+)\s*\/\s*(\d+)$/, (_, action, n, total) => (action === '吹泡泡' ? 'Blow a bubble' : 'Bubble') + ' · ' + n + ' / ' + total],
   [/^最高 (\d+) 分$/, (_, score) => 'Best: ' + score + ' points'],
   [/^已导入(.+)主题包。$/, (_, name) => translate(name, 'en') + ' theme pack imported.'],
   [/^已卸载(.+)主题包。$/, (_, name) => translate(name, 'en') + ' theme pack removed.'],
   [/^仅用于(.+)主题。图片保存在本机。$/, (_, name) => 'Applies to ' + translate(name, 'en') + '. The image is stored locally.'],
   [/^已载入 (\d+) 首本地音乐$/, (_, n) => 'Loaded ' + n + ' local tracks'],
   [/^正在加入房间 (.+)$/, (_, room) => 'Joining room ' + room],
   [/^已进入房间 (.+)$/, (_, room) => 'Joined room ' + room],
   [/^已复制房间号 (.+)$/, (_, room) => 'Copied room ID ' + room],
   [/^显示器 (\d+)(（主屏）)?$/, (_, monitor, primary) => 'Display ' + monitor + (primary ? ' (primary)' : '')],
   [/^录制中 (\d+) 条$/, (_, n) => 'Recording · ' + n + ' events'],
   [/^● 录制中 (\d+) 条$/, (_, n) => '● Recording · ' + n + ' events'],
   [/^已结束 · (\d+) 条 · (\d+) APM，可导出$/, (_, n, apm) => 'Finished · ' + n + ' events · ' + apm + ' APM. Ready to export.'],
   [/^已结束 · (\d+) 条，可导出$/, (_, n) => 'Finished · ' + n + ' events. Ready to export.'],
   [/^已更新槽位为 (.+)$/, (_, name) => 'Slot updated to ' + translate(name, 'en')],
   [/^已导出 (\d+) 项本地配置。$/, (_, n) => 'Exported ' + n + ' local settings.'],
   [/^已导入 (\d+) 项配置，重开面板或重启后完全生效。$/, (_, n) => 'Imported ' + n + ' settings. Reopen settings or restart to apply all changes.'],
   [/^未录制 · (.+)$/, (_, k) => 'Not recording · ' + translate(k, 'en')],
   [/^条目达上限，已结束 · (.+)$/, (_, count) => 'Recording limit reached · ' + count],
   [/^发送表情 · 槽位 (\d+)$/, (_, slot) => 'Send emote · Slot ' + slot],
   [/^导出 (.+)$/, (_, type) => 'Export ' + type],
   [/^设备 (.+)$/, (_, name) => 'Device ' + name],
   [/^按下：(.+)$/, (_, keys) => 'Pressed: ' + keys],
   [/^轴：(.+)$/, (_, axes) => 'Axes: ' + axes],
   [/^目标 (.+)$/, (_, target) => 'Target ' + target],
   [/^(.+) · 标准控件 B(\d+)$/, (_, name, number) => name + ' · Standard control B' + number],
   [/^图鉴试装失败[：:]\s*(.*)$/, (_, reason) => 'Appearance preview failed. ' + translate(reason, 'en')],
   [/^名称未加载 #(\d+)$/, (_, id) => 'Name unavailable #' + id],
   [/^已生成，有 (\d+) 个素材加载失败；关闭后重试可补全$/, (_, n) => 'Image generated. ' + n + ' assets failed to load. Close and retry to include them.'],
   [/^已生成 (\d+) 张长图（库存较多，已分段）$/, (_, n) => n + ' images generated for the large inventory.'],
   [/^(.+) · 官方试听$/, (_, track) => translate(track, 'en') + ' · Official preview'],
   [/^曲目：(.+)$/, (_, track) => 'Track: ' + translate(track, 'en')],
   [/^Helper v([\d.]+) 已下载并校验。$/, (_, version) => 'Helper v' + version + ' was downloaded and verified.'],
   [/^Helper v([\d.]+) 已通过增量补丁（([^）]+)）完成校验。$/, (_, version, sz) => 'Helper v' + version + ' verified via incremental patch (' + sz + ').'],
   [/^已免重启热更新至 v([\d.]+)（([^）]+)），界面已立即生效。$/, (_, version, sz) => 'Hot-updated to v' + version + ' (' + sz + ') without restarting. UI is now live.'],
   [/^正在尝试通过 GH-Proxy 下载 Helper v([\d.]+)…$/, (_, version) => 'Trying GH-Proxy for Helper v' + version + '…'],
   [/^正在从 GitHub 下载 Helper v([\d.]+)…$/, (_, version) => 'Downloading Helper v' + version + ' from GitHub…'],
   [/^正在通过 GH-Proxy 下载增量补丁（([^）]+)）…$/, (_, sz) => 'Downloading incremental patch via GH-Proxy (' + sz + ')…'],
   [/^加速补丁下载未完成，正在从 GitHub 重试（([^）]+)）…$/, (_, sz) => 'Mirror patch download failed. Retrying from GitHub (' + sz + ')…'],
   [/^正在从 GitHub 下载增量补丁（([^）]+)）…$/, (_, sz) => 'Downloading incremental patch from GitHub (' + sz + ')…'],
   [/^正在应用增量补丁并校验 Helper v([\d.]+)…$/, (_, version) => 'Applying incremental patch and verifying Helper v' + version + '…'],
   [/^正在通过 GH-Proxy 下载前端热更新（([^）]+)）…$/, (_, sz) => 'Downloading UI hot-update via GH-Proxy (' + sz + ')…'],
   [/^加速热更新未完成，正在从 GitHub 重试（([^）]+)）…$/, (_, sz) => 'Mirror hot-update failed. Retrying from GitHub (' + sz + ')…'],
   [/^正在从 GitHub 下载前端热更新（([^）]+)）…$/, (_, sz) => 'Downloading UI hot-update from GitHub (' + sz + ')…'],
   [/^GitHub 暂无适配官方 ([\d.]+) 的 Helper，可继续使用当前版本。$/, (_, version) => 'No Helper for official v' + version + ' is available on GitHub yet. You can keep using this version.'],
   [/^还需 (\d+) 秒$/, (_, seconds) => seconds + ' seconds left'],
   [/^正在生成 (\d+)\s*\/\s*(\d+)$/, (_, done, total) => 'Generating ' + done + ' / ' + total],
   [/^已发送(\d+)s$/, (_, seconds) => 'Sent · ' + seconds + 's'],
   [/^发送过于频繁，请等待(\d+)分(\d+)秒后再试$/, (_, minutes, seconds) => 'Too many requests. Try again in ' + minutes + 'm ' + seconds + 's.'],
   [/^生成失败[：:]\s*(.*)$/, (_, reason) => 'Could not generate the image. ' + translate(reason, 'en')],
   [/^赛季 (.+)$/, (_, season) => 'Season ' + season],
   [/^共 (\d+) 人上榜$/, (_, n) => n + ' players ranked'],
   [/^第 (\d+) 名$/, (_, n) => 'Rank #' + n],
   [/^欧气指数 ([\d.]+)$/, (_, v) => 'Luck Index ' + v],
   [/^欧气分 ([\d.]+)$/, (_, v) => 'Luck Score ' + v],
   [/^均权 ([\d.]+)$/, (_, v) => 'Avg ' + v],
   [/^收集 ([\d.]+)%$/, (_, v) => 'Collection ' + v + '%'],
   [/^收集度 ([\d.]+)%$/, (_, v) => 'Collection ' + v + '%'],
   [/^本地图鉴 (\d+) 件$/, (_, n) => 'Local catalog ' + n],
   [/^本月开箱 (\d+) 次$/, (_, n) => n + ' chests this month'],
   [/^(\d+)\s*箱$/, (_, n) => n + ' chests'],
   [/^([\d.]+)分$/, (_, v) => v + ' pts'],
   [/^(\d+)\s*件$/, (_, n) => n + ' items'],
   [/^金 (\d+) \/ 紫 (\d+) \/ 蓝 (\d+) \/ 绿 (\d+)$/, (_, e, r, u, c) => 'Gold ' + e + ' / Purple ' + r + ' / Blue ' + u + ' / Green ' + c],
   [/^金 (\d+) · 紫 (\d+) · 蓝 (\d+) · 绿 (\d+)$/, (_, e, r, u, c) => 'Gold ' + e + ' · Purple ' + r + ' · Blue ' + u + ' · Green ' + c],
   [/^已保存：(.+)（输入新链接可覆盖）$/, (_, u) => 'Saved: ' + u + ' (enter a new URL to replace)'],
   [/^已保存推送地址 \((.+)\)$/, (_, t) => 'Webhook URL saved (' + t + ')'],
   [/^已发送启动推送 \((.+)\)$/, (_, t) => 'Start push sent (' + t + ')'],
   [/^已发送退出推送 \((.+)\)$/, (_, t) => 'Exit push sent (' + t + ')'],
   [/^已推送开箱记录 \((.+)\)$/, (_, t) => 'Chest push sent (' + t + ')'],
   [/^测试推送成功 \((.+)\)$/, (_, t) => 'Test push succeeded (' + t + ')'],
   [/^推送失败（HTTP (\d+)）$/, (_, code) => 'Push failed (HTTP ' + code + ')'],
   [/^推送不可达[：:]\s*(.*)$/, (_, msg) => 'Webhook unreachable: ' + msg],
   [/^加载失败[：:]\s*(.*)$/, (_, msg) => 'Failed to load: ' + msg],
   [/^同步成功（图鉴：(.+)）$/, (_, msg) => 'Synced (catalog: ' + translate(msg, 'en') + ')'],
   [/^拉取背包失败\(HTTP (\d+)\)$/, (_, code) => 'Failed to fetch bag (HTTP ' + code + ')'],
   [/^拉取背包异常[：:]\s*(.*)$/, (_, msg) => 'Bag fetch error: ' + msg],
   [/^一键合成 \((\d+)(\+)?次\)$/, (_, n, plus) => 'Batch Craft (' + n + (plus || '') + ')'],
   [/^停止合成 \((\d+)\/(\d+)\)$/, (_, done, total) => 'Stop (' + done + '/' + total + ')'],
   [/^消耗材料（共 (\d+) 个）$/, (_, n) => 'Consumed (' + n + ')'],
   [/^获得物品（共 (\d+) 件）$/, (_, n) => 'Obtained (' + n + ')'],
   [/^共 (\d+)(\+)? 次 · 约 (\d+) 秒$/, (_, n, plus, sec) => n + (plus || '') + ' crafts · ~' + sec + 's'],
   [/^已停止批量合成，已完成 (\d+) 次$/, (_, n) => 'Batch craft stopped (' + n + ' completed)'],
   [/^后台自动合成完成：共 (\d+) 次（已记入合成记录）$/, (_, n) => 'Auto-craft completed: ' + n + ' crafts (saved to History)']
  ],
  tw: [
   [/^缚誓之核 (\d+\/5)(?: · (.*))?$/, (_, count, status) => '縛誓之核 ' + count + (status ? ' · ' + translate(status, 'tw') : '')],
   [/^自动 (\d+)s$/, (_, seconds) => '自動 ' + seconds + ' 秒'],
   [/^未识别稀有度 (\d+) 件，未计入饼图$/, (_, n) => '有 ' + n + ' 件未識別稀有度，未計入圓餅圖'],
   [/^有 (\d+) 个素材未加载，请重试$/, (_, n) => '有 ' + n + ' 個素材未載入，請重試'],
   [/^暂无已拥有的(.+)$/, (_, name) => '尚未擁有' + translate(name, 'tw')],
   [/^(.+)（续）$/, (_, name) => translate(name, 'tw') + '（續）'],
   [/^(吹泡泡|泡泡) · (\d+)\s*\/\s*(\d+)$/, (_, action, n, total) => (action === '吹泡泡' ? '吹泡泡' : '泡泡') + ' · ' + n + ' / ' + total],
   [/^最高 (\d+) 分$/, (_, score) => '最高 ' + score + ' 分'],
   [/^已导入(.+)主题包。$/, (_, name) => '已匯入' + translate(name, 'tw') + '主題包。'],
   [/^已卸载(.+)主题包。$/, (_, name) => '已移除' + translate(name, 'tw') + '主題包。'],
   [/^仅用于(.+)主题。图片保存在本机。$/, (_, name) => '僅用於' + translate(name, 'tw') + '主題。圖片儲存在本機。'],
   [/^已载入 (\d+) 首本地音乐$/, (_, n) => '已載入 ' + n + ' 首本機音樂'],
   [/^正在加入房间 (.+)$/, (_, room) => '正在加入房間 ' + room],
   [/^已进入房间 (.+)$/, (_, room) => '已進入房間 ' + room],
   [/^已复制房间号 (.+)$/, (_, room) => '已複製房間號碼 ' + room],
   [/^显示器 (\d+)(（主屏）)?$/, (_, monitor, primary) => '顯示器 ' + monitor + (primary ? '（主螢幕）' : '')],
   [/^录制中 (\d+) 条$/, (_, n) => '錄製中 ' + n + ' 筆'],
   [/^● 录制中 (\d+) 条$/, (_, n) => '● 錄製中 ' + n + ' 筆'],
   [/^已结束 · (\d+) 条 · (\d+) APM，可导出$/, (_, n, apm) => '已結束 · ' + n + ' 筆 · ' + apm + ' APM，可匯出'],
   [/^已结束 · (\d+) 条，可导出$/, (_, n) => '已結束 · ' + n + ' 筆，可匯出'],
   [/^已更新槽位为 (.+)$/, (_, name) => '已將欄位更新為 ' + translate(name, 'tw')],
   [/^已导出 (\d+) 项本地配置。$/, (_, n) => '已匯出 ' + n + ' 項本機設定。'],
   [/^已导入 (\d+) 项配置，重开面板或重启后完全生效。$/, (_, n) => '已匯入 ' + n + ' 項設定，重新開啟面板或重新啟動後才會全部生效。'],
   [/^未录制 · (.+)$/, (_, k) => '未錄製 · ' + translate(k, 'tw')],
   [/^条目达上限，已结束 · (.+)$/, (_, count) => '已達筆數上限，錄製結束 · ' + count],
   [/^发送表情 · 槽位 (\d+)$/, (_, slot) => '傳送表情 · 欄位 ' + slot],
   [/^导出 (.+)$/, (_, type) => '匯出 ' + type],
   [/^设备 (.+)$/, (_, name) => '裝置 ' + name],
   [/^按下：(.+)$/, (_, keys) => '按下：' + keys],
   [/^轴：(.+)$/, (_, axes) => '軸：' + axes],
   [/^目标 (.+)$/, (_, target) => '目標 ' + target],
   [/^(.+) · 标准控件 B(\d+)$/, (_, name, number) => name + ' · 標準按鈕 B' + number],
   [/^图鉴试装失败[：:]\s*(.*)$/, (_, reason) => '圖鑑試裝失敗：' + translate(reason, 'tw')],
   [/^名称未加载 #(\d+)$/, (_, id) => '名稱未載入 #' + id],
   [/^已生成，有 (\d+) 个素材加载失败；关闭后重试可补全$/, (_, n) => '已產生圖片，' + n + ' 個素材載入失敗，請關閉後重試'],
   [/^已生成 (\d+) 张长图（库存较多，已分段）$/, (_, n) => '已產生 ' + n + ' 張長圖（庫存較多，已分段）'],
   [/^(.+) · 官方试听$/, (_, track) => translate(track, 'tw') + ' · 官方試聽'],
   [/^曲目：(.+)$/, (_, track) => '曲目：' + translate(track, 'tw')],
   [/^Helper v([\d.]+) 已下载并校验。$/, (_, version) => 'Helper v' + version + ' 已下載並驗證。'],
   [/^Helper v([\d.]+) 已通过增量补丁（([^）]+)）完成校验。$/, (_, version, sz) => 'Helper v' + version + ' 已透過增量修補程式（' + sz + '）完成驗證。'],
   [/^已免重启热更新至 v([\d.]+)（([^）]+)），界面已立即生效。$/, (_, version, sz) => '已更新至 v' + version + '（' + sz + '），介面已立即套用，不必重新啟動。'],
   [/^正在尝试通过 GH-Proxy 下载 Helper v([\d.]+)…$/, (_, version) => '正在嘗試透過 GH-Proxy 下載 Helper v' + version + '…'],
   [/^正在从 GitHub 下载 Helper v([\d.]+)…$/, (_, version) => '正在從 GitHub 下載 Helper v' + version + '…'],
   [/^正在通过 GH-Proxy 下载增量补丁（([^）]+)）…$/, (_, sz) => '正在透過 GH-Proxy 下載增量修補程式（' + sz + '）…'],
   [/^加速补丁下载未完成，正在从 GitHub 重试（([^）]+)）…$/, (_, sz) => '加速下載未完成，正在從 GitHub 重試（' + sz + '）…'],
   [/^正在从 GitHub 下载增量补丁（([^）]+)）…$/, (_, sz) => '正在從 GitHub 下載增量修補程式（' + sz + '）…'],
   [/^正在应用增量补丁并校验 Helper v([\d.]+)…$/, (_, version) => '正在套用增量修補程式並驗證 Helper v' + version + '…'],
   [/^正在通过 GH-Proxy 下载前端热更新（([^）]+)）…$/, (_, sz) => '正在透過 GH-Proxy 下載介面熱更新（' + sz + '）…'],
   [/^加速热更新未完成，正在从 GitHub 重试（([^）]+)）…$/, (_, sz) => '熱更新下載未完成，正在從 GitHub 重試（' + sz + '）…'],
   [/^正在从 GitHub 下载前端热更新（([^）]+)）…$/, (_, sz) => '正在從 GitHub 下載介面熱更新（' + sz + '）…'],
   [/^GitHub 暂无适配官方 ([\d.]+) 的 Helper，可继续使用当前版本。$/, (_, version) => 'GitHub 尚無支援官方 ' + version + ' 的 Helper，可繼續使用目前版本。'],
   [/^还需 (\d+) 秒$/, (_, seconds) => '還需 ' + seconds + ' 秒'],
   [/^正在生成 (\d+)\s*\/\s*(\d+)$/, (_, done, total) => '正在產生 ' + done + ' / ' + total],
   [/^已发送(\d+)s$/, (_, seconds) => '已傳送 ' + seconds + ' 秒'],
   [/^发送过于频繁，请等待(\d+)分(\d+)秒后再试$/, (_, minutes, seconds) => '傳送過於頻繁，請等候 ' + minutes + ' 分 ' + seconds + ' 秒後再試'],
   [/^生成失败[：:]\s*(.*)$/, (_, reason) => '產生失敗：' + translate(reason, 'tw')],
   [/^赛季 (.+)$/, (_, season) => '賽季 ' + season],
   [/^共 (\d+) 人上榜$/, (_, n) => '共 ' + n + ' 人上榜'],
   [/^第 (\d+) 名$/, (_, n) => '第 ' + n + ' 名'],
   [/^欧气指数 ([\d.]+)$/, (_, v) => '歐氣指數 ' + v],
   [/^欧气分 ([\d.]+)$/, (_, v) => '歐氣分 ' + v],
   [/^均权 ([\d.]+)$/, (_, v) => '均權 ' + v],
   [/^收集 ([\d.]+)%$/, (_, v) => '收集 ' + v + '%'],
   [/^收集度 ([\d.]+)%$/, (_, v) => '收集度 ' + v + '%'],
   [/^本地图鉴 (\d+) 件$/, (_, n) => '本機圖鑑 ' + n + ' 件'],
   [/^本月开箱 (\d+) 次$/, (_, n) => '本月開箱 ' + n + ' 次'],
   [/^(\d+)\s*箱$/, (_, n) => n + ' 箱'],
   [/^([\d.]+)分$/, (_, v) => v + ' 分'],
   [/^(\d+)\s*件$/, (_, n) => n + ' 件'],
   [/^金 (\d+) \/ 紫 (\d+) \/ 蓝 (\d+) \/ 绿 (\d+)$/, (_, e, r, u, c) => '金 ' + e + ' / 紫 ' + r + ' / 藍 ' + u + ' / 綠 ' + c],
   [/^金 (\d+) · 紫 (\d+) · 蓝 (\d+) · 绿 (\d+)$/, (_, e, r, u, c) => '金 ' + e + ' · 紫 ' + r + ' · 藍 ' + u + ' · 綠 ' + c],
   [/^已保存：(.+)（输入新链接可覆盖）$/, (_, u) => '已儲存：' + u + '（輸入新連結可覆寫）'],
   [/^已保存推送地址 \((.+)\)$/, (_, t) => '已儲存推播網址 (' + t + ')'],
   [/^已发送启动推送 \((.+)\)$/, (_, t) => '已傳送啟動推播 (' + t + ')'],
   [/^已发送退出推送 \((.+)\)$/, (_, t) => '已傳送結束推播 (' + t + ')'],
   [/^已推送开箱记录 \((.+)\)$/, (_, t) => '已推播開箱紀錄 (' + t + ')'],
   [/^测试推送成功 \((.+)\)$/, (_, t) => '測試推播成功 (' + t + ')'],
   [/^推送失败（HTTP (\d+)）$/, (_, code) => '推播失敗（HTTP ' + code + '）'],
   [/^推送不可达[：:]\s*(.*)$/, (_, msg) => '無法連線至推播服務：' + msg],
   [/^加载失败[：:]\s*(.*)$/, (_, msg) => '載入失敗：' + msg],
   [/^同步成功（图鉴：(.+)）$/, (_, msg) => '同步成功（圖鑑：' + translate(msg, 'tw') + '）'],
   [/^拉取背包失败\(HTTP (\d+)\)$/, (_, code) => '取得背包失敗（HTTP ' + code + '）'],
   [/^拉取背包异常[：:]\s*(.*)$/, (_, msg) => '取得背包時發生錯誤：' + msg],
   [/^一键合成 \((\d+)(\+)?次\)$/, (_, n, plus) => '一鍵合成 (' + n + (plus || '') + '次)'],
   [/^停止合成 \((\d+)\/(\d+)\)$/, (_, done, total) => '停止合成 (' + done + '/' + total + ')'],
   [/^消耗材料（共 (\d+) 个）$/, (_, n) => '消耗素材（共 ' + n + ' 個）'],
   [/^获得物品（共 (\d+) 件）$/, (_, n) => '獲得物品（共 ' + n + ' 件）'],
   [/^共 (\d+)(\+)? 次 · 约 (\d+) 秒$/, (_, n, plus, sec) => '共 ' + n + (plus || '') + ' 次 · 約 ' + sec + ' 秒'],
   [/^已停止批量合成，已完成 (\d+) 次$/, (_, n) => '已停止批次合成，已完成 ' + n + ' 次'],
   [/^后台自动合成完成：共 (\d+) 次（已记入合成记录）$/, (_, n) => '背景自動合成完成：共 ' + n + ' 次（已記入合成紀錄）']
  ],
  kr: [
   [/^缚誓之核 (\d+\/5)(?: · (.*))?$/, (_, count, status) => '서약의 핵 ' + count + (status ? ' · ' + translate(status, 'kr') : '')],
   [/^自动 (\d+)s$/, (_, seconds) => '자동 ' + seconds + '초'],
   [/^未识别稀有度 (\d+) 件，未计入饼图$/, (_, n) => '희귀도를 알 수 없는 아이템 ' + n + '개를 차트에서 제외했습니다.'],
   [/^有 (\d+) 个素材未加载，请重试$/, (_, n) => '소재 ' + n + '개를 불러오지 못했습니다. 다시 시도해 주세요.'],
   [/^暂无已拥有的(.+)$/, (_, name) => '보유한 ' + translate(name, 'kr') + ' 없음'],
   [/^(.+)（续）$/, (_, name) => translate(name, 'kr') + ' (계속)'],
   [/^(吹泡泡|泡泡) · (\d+)\s*\/\s*(\d+)$/, (_, action, n, total) => (action === '吹泡泡' ? '비눗방울 불기' : '비눗방울') + ' · ' + n + ' / ' + total],
   [/^最高 (\d+) 分$/, (_, score) => '최고 ' + score + '점'],
   [/^已导入(.+)主题包。$/, (_, name) => translate(name, 'kr') + ' 테마 팩을 가져왔습니다.'],
   [/^已卸载(.+)主题包。$/, (_, name) => translate(name, 'kr') + ' 테마 팩을 제거했습니다.'],
   [/^仅用于(.+)主题。图片保存在本机。$/, (_, name) => translate(name, 'kr') + ' 테마에만 적용됩니다. 이미지는 이 기기에 저장됩니다.'],
   [/^已载入 (\d+) 首本地音乐$/, (_, n) => '로컬 음악 ' + n + '곡을 불러왔습니다.'],
   [/^正在加入房间 (.+)$/, (_, room) => '방 ' + room + ' 입장 중'],
   [/^已进入房间 (.+)$/, (_, room) => '방 ' + room + '에 입장했습니다.'],
   [/^已复制房间号 (.+)$/, (_, room) => '방 번호 ' + room + ' 복사 완료'],
   [/^显示器 (\d+)(（主屏）)?$/, (_, monitor, primary) => '모니터 ' + monitor + (primary ? ' (주 모니터)' : '')],
   [/^录制中 (\d+) 条$/, (_, n) => '기록 중 · ' + n + '건'],
   [/^● 录制中 (\d+) 条$/, (_, n) => '● 기록 중 · ' + n + '건'],
   [/^已结束 · (\d+) 条 · (\d+) APM，可导出$/, (_, n, apm) => '종료 · ' + n + '건 · ' + apm + ' APM · 내보내기 가능'],
   [/^已结束 · (\d+) 条，可导出$/, (_, n) => '종료 · ' + n + '건 · 내보내기 가능'],
   [/^已更新槽位为 (.+)$/, (_, name) => '슬롯 변경 완료 · ' + translate(name, 'kr')],
   [/^已导出 (\d+) 项本地配置。$/, (_, n) => '로컬 설정 ' + n + '개를 내보냈습니다.'],
   [/^已导入 (\d+) 项配置，重开面板或重启后完全生效。$/, (_, n) => '설정 ' + n + '개를 가져왔습니다. 모두 적용하려면 패널을 다시 열거나 앱을 재시작하세요.'],
   [/^未录制 · (.+)$/, (_, k) => '기록 안 함 · ' + translate(k, 'kr')],
   [/^条目达上限，已结束 · (.+)$/, (_, count) => '한도 도달로 기록 종료 · ' + count],
   [/^发送表情 · 槽位 (\d+)$/, (_, slot) => '이모티콘 전송 · 슬롯 ' + slot],
   [/^导出 (.+)$/, (_, type) => type + ' 내보내기'],
   [/^设备 (.+)$/, (_, name) => '장치 ' + name],
   [/^按下：(.+)$/, (_, keys) => '누른 키: ' + keys],
   [/^轴：(.+)$/, (_, axes) => '축: ' + axes],
   [/^目标 (.+)$/, (_, target) => '대상 ' + target],
   [/^(.+) · 标准控件 B(\d+)$/, (_, name, number) => name + ' · 표준 버튼 B' + number],
   [/^图鉴试装失败[：:]\s*(.*)$/, (_, reason) => '도감 미리 입기 실패: ' + translate(reason, 'kr')],
   [/^名称未加载 #(\d+)$/, (_, id) => '이름을 불러오지 못했습니다 #' + id],
   [/^已生成，有 (\d+) 个素材加载失败；关闭后重试可补全$/, (_, n) => '이미지를 생성했습니다. 소재 ' + n + '개를 불러오지 못했습니다. 닫고 다시 시도하세요.'],
   [/^已生成 (\d+) 张长图（库存较多，已分段）$/, (_, n) => '보유 아이템이 많아 긴 이미지 ' + n + '장으로 나눴습니다.'],
   [/^(.+) · 官方试听$/, (_, track) => translate(track, 'kr') + ' · 공식 미리 듣기'],
   [/^曲目：(.+)$/, (_, track) => '곡: ' + translate(track, 'kr')],
   [/^Helper v([\d.]+) 已下载并校验。$/, (_, version) => 'Helper v' + version + ' 다운로드 및 검증 완료'],
   [/^Helper v([\d.]+) 已通过增量补丁（([^）]+)）完成校验。$/, (_, version, sz) => '증분 패치(' + sz + ')로 Helper v' + version + ' 검증 완료'],
   [/^已免重启热更新至 v([\d.]+)（([^）]+)），界面已立即生效。$/, (_, version, sz) => 'v' + version + ' 핫 업데이트 완료(' + sz + '). 재시작 없이 즉시 적용됩니다.'],
   [/^正在尝试通过 GH-Proxy 下载 Helper v([\d.]+)…$/, (_, version) => 'GH-Proxy에서 Helper v' + version + ' 다운로드 시도 중…'],
   [/^正在从 GitHub 下载 Helper v([\d.]+)…$/, (_, version) => 'GitHub에서 Helper v' + version + ' 다운로드 중…'],
   [/^正在通过 GH-Proxy 下载增量补丁（([^）]+)）…$/, (_, sz) => 'GH-Proxy에서 증분 패치 다운로드 중(' + sz + ')…'],
   [/^加速补丁下载未完成，正在从 GitHub 重试（([^）]+)）…$/, (_, sz) => '패치 다운로드 실패. GitHub에서 다시 시도 중(' + sz + ')…'],
   [/^正在从 GitHub 下载增量补丁（([^）]+)）…$/, (_, sz) => 'GitHub에서 증분 패치 다운로드 중(' + sz + ')…'],
   [/^正在应用增量补丁并校验 Helper v([\d.]+)…$/, (_, version) => '증분 패치 적용 및 Helper v' + version + ' 검증 중…'],
   [/^正在通过 GH-Proxy 下载前端热更新（([^）]+)）…$/, (_, sz) => 'GH-Proxy에서 UI 핫 업데이트 다운로드 중(' + sz + ')…'],
   [/^加速热更新未完成，正在从 GitHub 重试（([^）]+)）…$/, (_, sz) => '핫 업데이트 다운로드 실패. GitHub에서 다시 시도 중(' + sz + ')…'],
   [/^正在从 GitHub 下载前端热更新（([^）]+)）…$/, (_, sz) => 'GitHub에서 UI 핫 업데이트 다운로드 중(' + sz + ')…'],
   [/^GitHub 暂无适配官方 ([\d.]+) 的 Helper，可继续使用当前版本。$/, (_, version) => 'GitHub에 공식 ' + version + ' 버전에 맞는 Helper가 없습니다. 현재 버전을 계속 사용할 수 있습니다.'],
   [/^还需 (\d+) 秒$/, (_, seconds) => seconds + '초 남음'],
   [/^正在生成 (\d+)\s*\/\s*(\d+)$/, (_, done, total) => '생성 중 ' + done + ' / ' + total],
   [/^已发送(\d+)s$/, (_, seconds) => '전송 완료 · ' + seconds + '초'],
   [/^发送过于频繁，请等待(\d+)分(\d+)秒后再试$/, (_, minutes, seconds) => '전송이 너무 잦습니다. ' + minutes + '분 ' + seconds + '초 후에 다시 시도하세요.'],
   [/^生成失败[：:]\s*(.*)$/, (_, reason) => '생성 실패: ' + translate(reason, 'kr')],
   [/^赛季 (.+)$/, (_, season) => '시즌 ' + season],
   [/^共 (\d+) 人上榜$/, (_, n) => '총 ' + n + '명 순위 진입'],
   [/^第 (\d+) 名$/, (_, n) => n + '위'],
   [/^欧气指数 ([\d.]+)$/, (_, v) => '행운 지수 ' + v],
   [/^欧气分 ([\d.]+)$/, (_, v) => '행운 점수 ' + v],
   [/^均权 ([\d.]+)$/, (_, v) => '평균 가중치 ' + v],
   [/^收集 ([\d.]+)%$/, (_, v) => '수집 ' + v + '%'],
   [/^收集度 ([\d.]+)%$/, (_, v) => '수집률 ' + v + '%'],
   [/^本地图鉴 (\d+) 件$/, (_, n) => '로컬 도감 ' + n + '개'],
   [/^本月开箱 (\d+) 次$/, (_, n) => '이번 달 보물상자 ' + n + '회'],
   [/^(\d+)\s*箱$/, (_, n) => '상자 ' + n + '개'],
   [/^([\d.]+)分$/, (_, v) => v + '점'],
   [/^(\d+)\s*件$/, (_, n) => n + '개'],
   [/^金 (\d+) \/ 紫 (\d+) \/ 蓝 (\d+) \/ 绿 (\d+)$/, (_, e, r, u, c) => '금색 ' + e + ' / 보라색 ' + r + ' / 파란색 ' + u + ' / 초록색 ' + c],
   [/^金 (\d+) · 紫 (\d+) · 蓝 (\d+) · 绿 (\d+)$/, (_, e, r, u, c) => '금색 ' + e + ' · 보라색 ' + r + ' · 파란색 ' + u + ' · 초록색 ' + c],
   [/^已保存：(.+)（输入新链接可覆盖）$/, (_, u) => '저장됨: ' + u + ' (새 URL을 입력해 변경)'],
   [/^已保存推送地址 \((.+)\)$/, (_, t) => '알림 주소 저장 완료 (' + t + ')'],
   [/^已发送启动推送 \((.+)\)$/, (_, t) => '시작 알림 전송 완료 (' + t + ')'],
   [/^已发送退出推送 \((.+)\)$/, (_, t) => '종료 알림 전송 완료 (' + t + ')'],
   [/^已推送开箱记录 \((.+)\)$/, (_, t) => '보물상자 개봉 기록 알림 전송 완료 (' + t + ')'],
   [/^测试推送成功 \((.+)\)$/, (_, t) => '테스트 알림 전송 성공 (' + t + ')'],
   [/^推送失败（HTTP (\d+)）$/, (_, code) => '알림 전송 실패 (HTTP ' + code + ')'],
   [/^推送不可达[：:]\s*(.*)$/, (_, msg) => '알림 서비스 연결 실패: ' + msg],
   [/^加载失败[：:]\s*(.*)$/, (_, msg) => '불러오기 실패: ' + msg],
   [/^同步成功（图鉴：(.+)）$/, (_, msg) => '동기화 완료 (도감: ' + translate(msg, 'kr') + ')'],
   [/^拉取背包失败\(HTTP (\d+)\)$/, (_, code) => '인벤토리 요청 실패 (HTTP ' + code + ')'],
   [/^拉取背包异常[：:]\s*(.*)$/, (_, msg) => '인벤토리 요청 오류: ' + msg],
   [/^一键合成 \((\d+)(\+)?次\)$/, (_, n, plus) => '일괄 합성 (' + n + (plus || '') + '회)'],
   [/^停止合成 \((\d+)\/(\d+)\)$/, (_, done, total) => '중지 (' + done + '/' + total + ')'],
   [/^消耗材料（共 (\d+) 个）$/, (_, n) => '소모 재료 (총 ' + n + '개)'],
   [/^获得物品（共 (\d+) 件）$/, (_, n) => '획득 아이템 (총 ' + n + '개)'],
   [/^共 (\d+)(\+)? 次 · 约 (\d+) 秒$/, (_, n, plus, sec) => '총 ' + n + (plus || '') + '회 · 약 ' + sec + '초'],
   [/^已停止批量合成，已完成 (\d+) 次$/, (_, n) => '일괄 합성 중지됨 (' + n + '회 완료)'],
   [/^后台自动合成完成：共 (\d+) 次（已记入合成记录）$/, (_, n) => '자동 합성 완료: 총 ' + n + '회 (합성 기록에 저장됨)']
  ],
  jp: [
   [/^缚誓之核 (\d+\/5)(?: · (.*))?$/, (_, count, status) => '誓いの核 ' + count + (status ? ' · ' + translate(status, 'jp') : '')],
   [/^自动 (\d+)s$/, (_, seconds) => '自動 ' + seconds + '秒'],
   [/^未识别稀有度 (\d+) 件，未计入饼图$/, (_, n) => 'レア度不明のアイテム ' + n + ' 件は円グラフから除外されました'],
   [/^有 (\d+) 个素材未加载，请重试$/, (_, n) => n + ' 件の素材を読み込めませんでした。再試行してください'],
   [/^暂无已拥有的(.+)$/, (_, name) => '所持済みの' + translate(name, 'jp') + 'はありません'],
   [/^(.+)（续）$/, (_, name) => translate(name, 'jp') + '（続き）'],
   [/^(吹泡泡|泡泡) · (\d+)\s*\/\s*(\d+)$/, (_, action, n, total) => (action === '吹泡泡' ? 'シャボン玉を吹く' : 'シャボン玉') + ' · ' + n + ' / ' + total],
   [/^最高 (\d+) 分$/, (_, score) => 'ベスト ' + score + ' 点'],
   [/^已导入(.+)主题包。$/, (_, name) => translate(name, 'jp') + 'テーマパックをインポートしました。'],
   [/^已卸载(.+)主题包。$/, (_, name) => translate(name, 'jp') + 'テーマパックをアンインストールしました。'],
   [/^仅用于(.+)主题。图片保存在本机。$/, (_, name) => translate(name, 'jp') + 'テーマ専用です。画像はローカルに保存されます。'],
   [/^已载入 (\d+) 首本地音乐$/, (_, n) => 'ローカル楽曲 ' + n + ' 曲を読み込みました'],
   [/^正在加入房间 (.+)$/, (_, room) => 'ルーム ' + room + ' に参加中'],
   [/^已进入房间 (.+)$/, (_, room) => 'ルーム ' + room + ' に入室しました'],
   [/^已复制房间号 (.+)$/, (_, room) => 'ルーム番号 ' + room + ' をコピーしました'],
   [/^显示器 (\d+)(（主屏）)?$/, (_, monitor, primary) => 'ディスプレイ ' + monitor + (primary ? '（メイン）' : '')],
   [/^录制中 (\d+) 条$/, (_, n) => '記録中 ' + n + ' 件'],
   [/^● 录制中 (\d+) 条$/, (_, n) => '● 記録中 ' + n + ' 件'],
   [/^已结束 · (\d+) 条 · (\d+) APM，可导出$/, (_, n, apm) => '記録終了 · ' + n + ' 件 · ' + apm + ' APM（出力可能）'],
   [/^已结束 · (\d+) 条，可导出$/, (_, n) => '記録終了 · ' + n + ' 件（出力可能）'],
   [/^已更新槽位为 (.+)$/, (_, name) => 'スロットを ' + translate(name, 'jp') + ' に更新しました'],
   [/^已导出 (\d+) 项本地配置。$/, (_, n) => 'ローカル設定 ' + n + ' 件をエクスポートしました。'],
   [/^已导入 (\d+) 项配置，重开面板或重启后完全生效。$/, (_, n) => '設定 ' + n + ' 件をインポートしました。パネルを開き直すか再起動すると反映されます。'],
   [/^未录制 · (.+)$/, (_, k) => '未記録 · ' + translate(k, 'jp')],
   [/^条目达上限，已结束 · (.+)$/, (_, count) => '上限に達したため終了 · ' + count],
   [/^发送表情 · 槽位 (\d+)$/, (_, slot) => 'スタンプ送信 · スロット ' + slot],
   [/^导出 (.+)$/, (_, type) => type + ' を出力'],
   [/^设备 (.+)$/, (_, name) => 'デバイス ' + name],
   [/^按下：(.+)$/, (_, keys) => '押下：' + keys],
   [/^轴：(.+)$/, (_, axes) => '軸：' + axes],
   [/^目标 (.+)$/, (_, target) => '対象 ' + target],
   [/^(.+) · 标准控件 B(\d+)$/, (_, name, number) => name + ' · 標準ボタン B' + number],
   [/^图鉴试装失败[：:]\s*(.*)$/, (_, reason) => '図鑑試着に失敗しました：' + translate(reason, 'jp')],
   [/^名称未加载 #(\d+)$/, (_, id) => '名称未読込 #' + id],
   [/^已生成，有 (\d+) 个素材加载失败；关闭后重试可补全$/, (_, n) => '生成完了（' + n + ' 件の素材読込失敗。閉じて再試行すると補完できます）'],
   [/^已生成 (\d+) 张长图（库存较多，已分段）$/, (_, n) => 'ロング画像を ' + n + ' 枚生成しました（アイテム数が多いため分割）'],
   [/^(.+) · 官方试听$/, (_, track) => translate(track, 'jp') + ' · 公式試聴'],
   [/^曲目：(.+)$/, (_, track) => '曲名：' + translate(track, 'jp')],
   [/^Helper v([\d.]+) 已下载并校验。$/, (_, version) => 'Helper v' + version + ' のダウンロードと検証が完了しました。'],
   [/^Helper v([\d.]+) 已通过增量补丁（([^）]+)）完成校验。$/, (_, version, sz) => 'Helper v' + version + ' の差分パッチ（' + sz + '）の適用と検証が完了しました。'],
   [/^已免重启热更新至 v([\d.]+)（([^）]+)），界面已立即生效。$/, (_, version, sz) => '再起動不要で v' + version + '（' + sz + '）へホットアップデートしました。UI に即時反映されています。'],
   [/^正在尝试通过 GH-Proxy 下载 Helper v([\d.]+)…$/, (_, version) => 'GH-Proxy 経由で Helper v' + version + ' をダウンロード中…'],
   [/^正在从 GitHub 下载 Helper v([\d.]+)…$/, (_, version) => 'GitHub から Helper v' + version + ' をダウンロード中…'],
   [/^正在通过 GH-Proxy 下载增量补丁（([^）]+)）…$/, (_, sz) => 'GH-Proxy 経由で差分パッチ（' + sz + '）をダウンロード中…'],
   [/^加速补丁下载未完成，正在从 GitHub 重试（([^）]+)）…$/, (_, sz) => 'ミラーでのパッチ取得に失敗したため、GitHub から再試行中（' + sz + '）…'],
   [/^正在从 GitHub 下载增量补丁（([^）]+)）…$/, (_, sz) => 'GitHub から差分パッチ（' + sz + '）をダウンロード中…'],
   [/^正在应用增量补丁并校验 Helper v([\d.]+)…$/, (_, version) => '差分パッチを適用し Helper v' + version + ' を検証中…'],
   [/^正在通过 GH-Proxy 下载前端热更新（([^）]+)）…$/, (_, sz) => 'GH-Proxy 経由で UI ホットアップデート（' + sz + '）をダウンロード中…'],
   [/^加速热更新未完成，正在从 GitHub 重试（([^）]+)）…$/, (_, sz) => 'ミラーでのホットアップデートに失敗したため、GitHub から再試行中（' + sz + '）…'],
   [/^正在从 GitHub 下载前端热更新（([^）]+)）…$/, (_, sz) => 'GitHub から UI ホットアップデート（' + sz + '）をダウンロード中…'],
   [/^GitHub 暂无适配官方 ([\d.]+) 的 Helper，可继续使用当前版本。$/, (_, version) => '公式 v' + version + ' 対応の Helper はまだ GitHub に公開されていません。現在のバージョンを引き続きご利用いただけます。'],
   [/^还需 (\d+) 秒$/, (_, seconds) => '残り ' + seconds + ' 秒'],
   [/^正在生成 (\d+)\s*\/\s*(\d+)$/, (_, done, total) => '生成中 ' + done + ' / ' + total],
   [/^已发送(\d+)s$/, (_, seconds) => '送信済 ' + seconds + '秒'],
   [/^发送过于频繁，请等待(\d+)分(\d+)秒后再试$/, (_, minutes, seconds) => '送信頻度が高すぎます。' + minutes + '分' + seconds + '秒後に再試行してください'],
   [/^生成失败[：:]\s*(.*)$/, (_, reason) => '画像生成に失敗しました：' + translate(reason, 'jp')],
   [/^赛季 (.+)$/, (_, season) => 'シーズン ' + season],
   [/^共 (\d+) 人上榜$/, (_, n) => 'ランクイン ' + n + ' 人'],
   [/^第 (\d+) 名$/, (_, n) => n + ' 位'],
   [/^欧气指数 ([\d.]+)$/, (_, v) => '幸運指数 ' + v],
   [/^欧气分 ([\d.]+)$/, (_, v) => '幸運スコア ' + v],
   [/^均权 ([\d.]+)$/, (_, v) => '平均 ' + v],
   [/^收集 ([\d.]+)%$/, (_, v) => '収集率 ' + v + '%'],
   [/^收集度 ([\d.]+)%$/, (_, v) => '収集率 ' + v + '%'],
   [/^本地图鉴 (\d+) 件$/, (_, n) => 'ローカル図鑑 ' + n + ' 件'],
   [/^本月开箱 (\d+) 次$/, (_, n) => '今月の開封 ' + n + ' 回'],
   [/^(\d+)\s*箱$/, (_, n) => n + ' 箱'],
   [/^([\d.]+)分$/, (_, v) => v + '点'],
   [/^(\d+)\s*件$/, (_, n) => n + '件'],
   [/^金 (\d+) \/ 紫 (\d+) \/ 蓝 (\d+) \/ 绿 (\d+)$/, (_, e, r, u, c) => '金 ' + e + ' / 紫 ' + r + ' / 青 ' + u + ' / 緑 ' + c],
   [/^金 (\d+) · 紫 (\d+) · 蓝 (\d+) · 绿 (\d+)$/, (_, e, r, u, c) => '金 ' + e + ' · 紫 ' + r + ' · 青 ' + u + ' · 緑 ' + c],
   [/^已保存：(.+)（输入新链接可覆盖）$/, (_, u) => '保存済：' + u + '（新しい URL を入力すると上書きされます）'],
   [/^已保存推送地址 \((.+)\)$/, (_, t) => 'Webhook URL を保存しました (' + t + ')'],
   [/^已发送启动推送 \((.+)\)$/, (_, t) => '起動通知を送信しました (' + t + ')'],
   [/^已发送退出推送 \((.+)\)$/, (_, t) => '終了通知を送信しました (' + t + ')'],
   [/^已推送开箱记录 \((.+)\)$/, (_, t) => '宝箱開封を通知しました (' + t + ')'],
   [/^测试推送成功 \((.+)\)$/, (_, t) => 'テスト送信成功 (' + t + ')'],
   [/^推送失败（HTTP (\d+)）$/, (_, code) => '送信失敗（HTTP ' + code + '）'],
   [/^推送不可达[：:]\s*(.*)$/, (_, msg) => '通知先に接続できません：' + msg],
   [/^加载失败[：:]\s*(.*)$/, (_, msg) => '読み込み失敗：' + msg],
   [/^同步成功（图鉴：(.+)）$/, (_, msg) => '同期完了（図鑑：' + translate(msg, 'jp') + '）'],
   [/^拉取背包失败\(HTTP (\d+)\)$/, (_, code) => '所持品取得失敗 (HTTP ' + code + ')'],
   [/^拉取背包异常[：:]\s*(.*)$/, (_, msg) => '所持品取得エラー：' + msg],
   [/^一键合成 \((\d+)(\+)?次\)$/, (_, n, plus) => '一括合成 (' + n + (plus || '') + '回)'],
   [/^停止合成 \((\d+)\/(\d+)\)$/, (_, done, total) => '停止 (' + done + '/' + total + ')'],
   [/^消耗材料（共 (\d+) 个）$/, (_, n) => '消費素材（計 ' + n + ' 個）'],
   [/^获得物品（共 (\d+) 件）$/, (_, n) => '獲得アイテム（計 ' + n + ' 件）'],
   [/^共 (\d+)(\+)? 次 · 约 (\d+) 秒$/, (_, n, plus, sec) => '計 ' + n + (plus || '') + ' 回 · 約 ' + sec + ' 秒'],
   [/^已停止批量合成，已完成 (\d+) 次$/, (_, n) => '一括合成を停止しました（' + n + ' 回完了）'],
   [/^后台自动合成完成：共 (\d+) 次（已记入合成记录）$/, (_, n) => '自動合成完了：計 ' + n + ' 回（合成履歴に記録）']
  ]
 };
 const tags={zh:'zh-CN',tw:'zh-TW',en:'en',jp:'ja',kr:'ko'};
 const normalize = value => {
  switch (value) {
   case 'ja': return 'jp';
   case 'ko': case 'ko-KR': return 'kr';
   case 'zh-TW': case 'zh-Hant': case 'zh-HK': return 'tw';
   case 'zh-CN': case 'zh-Hans': return 'zh';
   default: return value;
  }
 };
 const valid = value => typeof value==='string' && Object.hasOwn(tags,value);
 function saved() {
  try { const value = normalize(localStorage.getItem(key)); return valid(value) ? value : null; }
  catch { return null; }
 }
 const read = () => saved() ?? 'zh';
 async function preference(method, value = '') {
  if (!endpoint) return null;
  try {
   const response = await fetch(endpoint + (value ? '/' + value : ''), { method, headers: { 'X-Wuwa-Action': '1' }, cache: 'no-store', signal: AbortSignal.timeout(800) });
   return response.ok ? await response.json() : null;
  } catch { return null; }
 }
 let writing = Promise.resolve();
 function remember(value) {
  const norm = normalize(value);
  if (!endpoint || !valid(norm)) return null;
  writing = writing.then(() => preference('POST', norm));
  return writing;
 }
 async function restore() {
  const local = saved(), remote = normalize((await preference('GET'))?.locale);
  if (valid(remote)) return remote;
  if (local) await remember(local);
  return local;
 }
 function translate(value, locale = read()) {
  const lang = normalize(locale);
  if (lang === 'zh' || !valid(lang) || typeof value !== 'string') return value;
  const words = value.trim();
  if (!words) return value;
  const table = getTable(lang);
  const match = table && table.get(words);
  if (match) return value.replace(words, () => match);
  // Every dynamic pattern has a Chinese literal. Skip counters, timestamps
  // and already localized text before testing the full set of patterns.
  if (!/[\u3400-\u9fff]/.test(words)) return value;
  const formats = formatsByLocale[lang] || [];
  for (const [pattern, format] of formats) {
   const parts = words.match(pattern);
   if (parts) return value.replace(words, () => format(...parts));
  }
  return value;
 }
 function install(doc, initialLocale = read()) {
  let locale = normalize(initialLocale);
  const ignored = 'script,style,textarea,[contenteditable],[data-wt-user-text],[data-wt-localized],.atlas-name-inner,.role-nick,.room-member-name';
  const names = ['title', 'aria-label', 'placeholder', 'alt'];
  const records = new WeakMap();
  function textRecord(node, name, value) {
   const previous = records.get(node)?.get(name);
   if (previous?.localized === value && previous?.lang === locale) return;
   const source = previous?.localized === value ? previous.source : value;
   if (!source) return;
   const localized = translate(source, locale);
   if (localized !== value) {
    let entry = records.get(node);
    if (!entry) records.set(node, entry = new Map());
    entry.set(name, { source, localized, lang:locale });
    if (name) node.setAttribute(name, localized);
    else node.nodeValue = localized;
   } else if (previous && previous.localized !== value) {
    records.get(node).delete(name);
   }
  }
  function inspect(node) {
   const el = node.nodeType === 1 ? node : node.parentElement;
   if (!el || el.closest(ignored)) return;
   if (node.nodeType === 3) textRecord(node, '', node.nodeValue);
   if (node.nodeType === 1) {
    for (const name of names) textRecord(node, name, node.getAttribute(name));
   }
  }
  function tree(node) {
   inspect(node);
   if (node.nodeType !== 1 && node.nodeType !== 11) return;
   const { SHOW_ELEMENT, SHOW_TEXT } = doc.defaultView.NodeFilter;
   const walker = doc.createTreeWalker(node, SHOW_ELEMENT | SHOW_TEXT);
   while (walker.nextNode()) inspect(walker.currentNode);
  }
  const observer = new MutationObserver(changes => {
   if (locale === 'zh') return;
   for (const change of changes) {
    if (change.type === 'childList') {
     for(const node of change.addedNodes) if(node.isConnected) tree(node);
    } else if(change.target.isConnected) inspect(change.target);
   }
  });
  let observing = false;
  function setLanguage(next) {
   const norm = normalize(next);
   const chosen = valid(norm) ? norm : 'zh';
   const hadNonZh = locale !== 'zh';
   locale = chosen;
   doc.documentElement.lang = tags[chosen];
   if (chosen !== 'zh') {
    tree(doc.documentElement);
    if (!observing) {
     observer.observe(doc.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: names });
     observing = true;
    }
   } else {
    if (observing) {
     observer.disconnect();
     observing = false;
    }
    if (hadNonZh) tree(doc.documentElement);
   }
  }
  setLanguage(locale);
  return setLanguage;
 }
 return { read, translate, install, restore, remember };
})();
