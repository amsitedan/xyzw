// ==UserScript==
// @name         喵霸之王
// @namespace    http://tampermonkey.net/
// @version      7.5.3
// @description  v7.5.3 - 加入护卫及盐场战报
// @author       汉汉 & Gemini
// @match        *://xxz-xyzw-res.hortorgames.com/h5web/*
// @grant        none
// @run-at       document-end
// ==/UserScript==


(function() {
    'use strict';

    const SCRIPT_VERSION = '7.5.3'; // 在此定义脚本版本号

     // ===================== 样式部分 =====================
    const style = document.createElement('style');
    style.textContent = `
        :root {
            --panel-bg: linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(245,247,250,0.95) 100%);
            --panel-bg-solid: rgba(250, 252, 255, 0.98);
            --glass-border: rgba(100, 120, 180, 0.15);
            --highlight: #6366f1; --highlight-light: #818cf8;
            --text-primary: #1e293b; --text-secondary: #64748b;
            --item-bg: rgba(255, 255, 255, 0.8); --item-border: rgba(100, 116, 139, 0.12);
            --success: #10b981; --error: #ef4444;
            --accent-gradient: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            --shadow-sm: 0 2px 8px rgba(0,0,0,0.08);
            --shadow-md: 0 4px 16px rgba(0,0,0,0.12);
            --shadow-lg: 0 8px 32px rgba(0,0,0,0.16);
        }

        /* 主面板 - 现代玻璃态设计 */
        .xianxia-panel {
            color-scheme: light !important;
            background: var(--panel-bg-solid) !important;
            color: var(--text-primary) !important;
            position:fixed;top:10px;backdrop-filter:blur(20px) saturate(180%);
            border:1px solid var(--glass-border);
            border-radius:16px;z-index:10000;
            font-family:'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            box-shadow:var(--shadow-lg), inset 0 1px 0 rgba(255,255,255,0.8);
            transition:all .3s cubic-bezier(0.4, 0, 0.2, 1);
            overflow:hidden;
        }
        .xianxia-panel::before {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0;
            height: 100%;
            background: var(--panel-bg);
            z-index: -1;
            border-radius: 16px;
        }

        .xianxia-panel.collapse{
            width:48px;height:48px;right:12px;
            min-height:auto;display:flex;align-items:center;justify-content:center;
            border-radius:14px;
            box-shadow:var(--shadow-md);
        }
        .xianxia-panel.expanded{
            width:90vw;max-width:540px;right:12px;max-height:85vh;
            display:flex;flex-direction:column;
            box-shadow:var(--shadow-lg);
        }
        
        .panel-header{
            background:linear-gradient(180deg, rgba(99,102,241,0.08) 0%, transparent 100%) !important;
            cursor:pointer;display:flex !important;align-items:center !important;
            padding:12px 16px !important;flex-shrink:0;width:100%;box-sizing:border-box !important;
            transition:all .2s ease; position: relative; z-index: 1;
            border-bottom: 1px solid rgba(99,102,241,0.1);
        }
        .xianxia-panel.expanded .panel-header { justify-content:flex-start !important; }
        .xianxia-panel.collapse .panel-header { 
            justify-content: center !important; 
            align-items: center !important;
            padding: 0 !important;
            height: 100%;
            background: transparent !important;
            border-bottom: none;
        }

        .panel-title{
            flex-grow: 1; 
            font-weight:700;
            font-size:15px;
            text-align:left;
            white-space:nowrap;
            overflow:hidden;
            text-overflow:ellipsis;
            margin-right:15px !important; 
            color: var(--text-primary) !important;
            background: var(--accent-gradient);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        .panel-icon{font-size:24px;line-height:1;width:100%;text-align:center;display:flex;align-items:center;justify-content:center;}
        .xianxia-panel.expanded .panel-icon { display: none; }
        .xianxia-panel.collapse .panel-title, .xianxia-panel.collapse .opacity-control { display: none; }
        .opacity-control{display:flex;align-items:center;gap:8px;flex-shrink:0;}
        .opacity-control label{font-size:11px;color:var(--text-secondary) !important;white-space:nowrap;font-weight:500;}
        .opacity-control input{width:80px;height:4px;-webkit-appearance:none;background:rgba(99,102,241,.15);border-radius:4px;outline:none;transition:background .2s;}
        .opacity-control input:hover{background:rgba(99,102,241,.25);}
        .opacity-control input::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;background:linear-gradient(135deg, #6366f1,0%, #8b5cf6 100%);cursor:pointer;box-shadow:0 2px 6px rgba(99,102,241,0.3);}
        .opacity-value{font-size:11px;color:var(--highlight) !important;min-width:36px;text-align:left;font-weight:600;}
        
        .panel-content{padding:12px 0 0 0;display:none;overflow-y:auto;max-height:calc(85vh - 60px); position: relative; z-index: 1;}
        .expanded .panel-content{display:block;animation:slideIn .3s ease-out}
        @keyframes slideIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
        
        .tab-nav{display:flex;padding:0 8px;margin-bottom:10px;border-bottom:1px solid var(--item-border) !important;gap:2px;}
        .tab-btn{flex:1;padding:8px 6px;border:none;background:transparent;color:var(--text-secondary) !important;cursor:pointer;font-size:11px;font-weight:600;transition:all .2s ease;border-bottom:2px solid transparent; text-align:center;border-radius:6px 6px 0 0;}
        .tab-btn:hover{color:var(--highlight) !important;background:rgba(99,102,241,0.05);}
        .tab-btn.active{color:var(--highlight) !important;border-bottom-color:var(--highlight) !important;background:rgba(99,102,241,0.08);}
        .tab-pane{display:none; padding:0 12px 12px 12px;}
        .tab-pane.active{display:block;animation:fadeIn .3s ease-out}
        @keyframes fadeIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
        .sub-nav{display:flex;gap:8px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--item-border) !important; flex-wrap: wrap;}
        .sub-tab-btn{font-size:11px;padding:4px 8px;color:var(--text-secondary) !important;background:transparent;border:none;cursor:pointer;border-radius:6px;transition:all .2s ease;}
        .sub-tab-btn:hover{color:var(--highlight) !important;background:rgba(99,102,241,0.05);}
        .sub-tab-btn.active{color:#fff !important;background:var(--accent-gradient);font-weight:600;box-shadow:0 2px 8px rgba(99,102,241,0.3);}
.module-content{display:none;}
.module-content.active{display:block;}
        .sub-pane{display:none;}
        .sub-pane.active{display:block;}

        .task-section{background:var(--item-bg) !important;border:1px solid var(--item-border) !important; margin:0 0 10px 0;padding:12px;border-radius:12px;box-shadow:var(--shadow-sm);}
        .task-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;}
        .task-header h4{margin:0;color:var(--highlight) !important;font-size:13px;font-weight:700;display:flex;align-items:center;gap:6px;}
        .status{font-size:10px;color:#fff !important;background:var(--accent-gradient);padding:4px 8px;border-radius:20px;font-weight:600;box-shadow:0 2px 6px rgba(99,102,241,0.2);}
        .task-row {display:flex;align-items:center;gap:8px;margin-bottom:8px;}
        .task-row:last-child {margin-bottom:0;}
        .task-row .task-label {width:55px;font-size:11px;color:var(--text-secondary) !important;flex-shrink:0; text-align:right; padding-right:4px;font-weight:500;}
        .task-row input {width:70px;flex-grow:0;}
        .task-row .task-btn {flex:1;}
        .task-btn{display:block;width:100%;margin:0;padding:10px 12px;background:rgba(99,102,241,0.08) !important;border:1px solid rgba(99,102,241,0.15) !important;border-radius:10px;color:var(--highlight) !important;font-weight:600;cursor:pointer;font-size:11px;transition:all .2s ease;}
        .task-btn:hover{background:rgba(99,102,241,0.12) !important;border-color:rgba(99,102,241,0.25) !important;transform:translateY(-1px);box-shadow:var(--shadow-sm);}
        .task-btn:active{transform:translateY(0);}
        .task-btn:disabled{background:rgba(0,0,0,0.03) !important;border-color:transparent !important;color:#a0aec0 !important;cursor:not-allowed;transform:none;box-shadow:none;}
        .task-btn.stop{background:rgba(239, 68, 68, 0.08) !important;border:1px solid rgba(239, 68, 68, 0.15) !important;color:var(--error) !important;}
        .task-btn.stop:hover{background:rgba(239, 68, 68, 0.12) !important;border-color:rgba(239, 68, 68, 0.25) !important;}
        .task-row input{border:1px solid var(--item-border) !important;background:rgba(255,255,255,0.8) !important;color:var(--text-primary) !important;padding:10px 12px;border-radius:10px;font-size:11px;min-width:0; text-align:center;transition:all .2s ease;}
        .task-row input:focus{border-color:var(--highlight) !important;box-shadow:0 0 0 3px rgba(99,102,241,0.1);}
        .other-buttons{display:grid;grid-template-columns:1fr 1fr;gap:8px}.other-btn{padding:8px;font-size:12px}
        
        .count-selector{display:flex;align-items:center;justify-content:center;gap:10px;}
        .count-selector .task-btn{flex:0 0 30px; padding: 5px; font-size: 16px; line-height: 1;}
        .count-selector .count-display{font-size:14px;font-weight:600;color:var(--text-primary) !important;width:40px;text-align:center;}

        .daily-task-list{border-top: 1px solid var(--item-border) !important; padding-top: 10px;}
        .main-action-buttons{margin-top:8px !important; display:flex !important; flex-wrap:nowrap !important; gap:4px !important; width:100% !important;}
        .main-action-buttons > button{flex:1 !important; flex-basis:33.333% !important; padding:6px 4px !important; font-size:12px !important; margin:0 !important; height:34px !important; min-height:34px !important; box-sizing:border-box !important; border-radius:4px !important; display:flex !important; align-items:center !important; justify-content:center !important; white-space:nowrap !important; overflow:hidden !important; text-overflow:ellipsis !important;}
        .main-action-buttons > button[data-task="one-key-100"]{color:#ff6b6b !important; font-weight:bold !important;}
        .daily-task-item{display:flex;align-items:center;margin-bottom:4px;}
        .daily-task-item:last-child{margin-bottom:0;}
        .daily-task-info{display:flex; align-items:center; flex-grow:1;}
        .daily-task-item input[type="checkbox"]{margin-right:7px;width:15px;height:15px;accent-color:var(--highlight);}
        .daily-task-item label{font-size:11px;color:var(--text-secondary) !important;}
        .daily-task-item .task-btn{flex-shrink:0;width:65px;padding:3px 5px;font-size:10px;}
        
        .car-data-container, .ws-log-container{margin:0;border:none;background:transparent;}
        .car-data-table{width:100%;border-collapse:collapse;font-size:10px;}
        .car-data-table th{background:rgba(0,0,0,.02) !important;border:1px solid var(--item-border) !important; padding: 5px 3px; font-size:11px; color: var(--text-secondary) !important;}
        .car-data-table td{border:1px solid var(--item-border) !important;color:var(--text-secondary) !important;padding:5px 3px;vertical-align:middle; text-align:center;}
        .car-rewards{color: var(--text-primary) !important;line-height:1.4em; text-align:left; padding-left:5px !important;}
        .car-action-btn{font-size:10px;margin:2px auto;width:50px;border-radius:4px; padding:3px 0; background:rgba(0,0,0,0.05); border:1px solid rgba(0,0,0,0.1); color: var(--text-secondary); }
        .car-action-btn:hover{background:rgba(0,0,0,0.1);}
        .car-action-btn.send{background:rgba(76, 175, 80, .1);border-color:rgba(76, 175, 80, .2); color: #2f6f44;}
        .car-action-btn.claim{background:rgba(255, 152, 0, .1);border-color:rgba(255, 152, 0, .2); color: #b95f00;}
        .car-action-btn.is-disabled{background:rgba(0,0,0,0.04) !important; border-color:transparent !important; color:#ccc !important; transform: none; box-shadow: none;}
        .pity-counter.mythic-guaranteed{color:#e53e3e;font-weight:bold;}
        
        /* 胜率测试相关样式 */
        .winrate-result-item { margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px dotted var(--item-border); line-height: 1.3; }
        .winrate-result-item:last-child { border-bottom: none; }
        .winrate-win { color: var(--success); font-weight: bold; }
        .winrate-loss { color: var(--error); font-weight: bold; }
        .winrate-opponent-placeholder { color: var(--text-secondary); }

        #ws-monitor-module .other-buttons { margin-top: 10px; }
        .ws-log-container { max-height: 55vh; overflow-y: auto; background: rgba(0,0,0,0.02) !important; border-radius: 8px; padding: 10px; border: 1px solid var(--item-border) !important; margin-top: 10px; }
        .ws-log-entry { position: relative; font-family: 'Courier New', Courier, monospace; font-size: 11px; margin-bottom: 8px; padding: 8px; border-radius: 4px; border: 1px solid transparent; word-break: break-all; }
        .ws-log-entry .log-header { font-weight: bold; margin-bottom: 4px; color: inherit !important; }
        .ws-log-entry .log-header.send { color: var(--success) !important; }
        .ws-log-entry.send { border-color: rgba(56, 161, 105, 0.2) !important; background: rgba(56, 161, 105, 0.05) !important; }
        .ws-log-entry .log-header.receive { color: var(--highlight) !important; }
        .ws-log-entry.receive { border-color: rgba(49, 130, 206, 0.2) !important; background: rgba(49, 130, 206, 0.05) !important; }
        .ws-log-entry .log-time { font-size: 10px; color: var(--text-secondary) !important; margin-left: 8px; }
        .ws-log-content { white-space: pre-wrap; color: var(--text-primary) !important; }
        .ws-log-content.collapsed { max-height: 2.5em; overflow: hidden; text-overflow: ellipsis; position: relative; padding-right: 50px; }
        .log-actions { position: absolute; top: 5px; right: 5px; display: flex; gap: 5px; }
        .log-actions button { font-size: 10px; padding: 2px 5px; border-radius: 4px; background: rgba(0,0,0,0.08) !important; border: none !important; color: var(--text-secondary) !important; cursor: pointer; }
        .log-actions button:hover { background: rgba(0,0,0,0.15) !important; color: var(--text-primary) !important; }
        
        .gvh-toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--item-bg);backdrop-filter:blur(5px);border:1px solid var(--item-border);color:var(--text-primary);padding:10px 20px;border-radius:8px;font-size:13px;z-index:10001;box-shadow:0 4px 20px rgba(0,0,0,.1);animation:gvh-slideIn .3s,gvh-fadeOut .3s 2.7s}
        .gvh-toast.success{border-color:var(--success);color:var(--success);}
        .gvh-toast.error{border-color:var(--highlight);color:var(--error);}
        .gvh-toast.info{border-color:var(--highlight);color:var(--highlight);}
        
        /* 阵容助手样式 */
        .lineup-hero-card{display:flex;align-items:center;gap:6px;padding:6px;background:var(--item-bg);border:1px solid var(--item-border);border-radius:6px;min-width:120px;cursor:pointer;transition:all .2s;}
        .lineup-hero-card:hover{border-color:var(--highlight);box-shadow:0 2px 8px rgba(49,130,206,0.15);}
        .lineup-hero-card.empty{border-style:dashed;opacity:0.6;}
        .lineup-hero-avatar{width:32px;height:32px;border-radius:4px;object-fit:cover;background:rgba(0,0,0,0.1);}
        .lineup-hero-avatar.placeholder{display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--text-secondary);}
        .lineup-hero-info{flex:1;min-width:0;}
        .lineup-hero-name{font-size:11px;font-weight:500;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
        .lineup-hero-level{font-size:9px;color:var(--highlight);}
        .lineup-hero-stats{display:flex;gap:3px;margin-top:2px;}
        .stat-box{font-size:8px;padding:1px 4px;border-radius:3px;background:rgba(0,0,0,0.06);border:1px solid rgba(0,0,0,0.08);white-space:nowrap;}
        .stat-power{background:rgba(239,68,68,0.1);border-color:rgba(239,68,68,0.2);color:#dc2626;}
        .stat-hp{background:rgba(34,197,94,0.1);border-color:rgba(34,197,94,0.2);color:#16a34a;}
        .stat-attack{background:rgba(59,130,246,0.1);border-color:rgba(59,130,246,0.2);color:#2563eb;}
        .stat-speed{background:rgba(168,85,247,0.1);border-color:rgba(168,85,247,0.2);color:#9333ea;}
        .lineup-hero-level{font-size:9px;color:var(--text-secondary);}
        .lineup-hero-pos{font-size:9px;color:var(--text-secondary);background:rgba(0,0,0,0.05);padding:1px 4px;border-radius:3px;}
        .lineup-team-btn{padding:3px 8px;font-size:10px;border-radius:4px;border:1px solid var(--item-border);background:transparent;color:var(--text-secondary);cursor:pointer;transition:all .2s;}
        .lineup-team-btn:hover{border-color:var(--highlight);color:var(--highlight);}
        .lineup-team-btn.active{background:var(--highlight);color:#fff;border-color:var(--highlight);}
        .lineup-saved-item{display:flex;align-items:center;justify-content:space-between;padding:6px;margin-bottom:4px;background:rgba(0,0,0,0.02);border-radius:4px;border:1px solid var(--item-border);}
        .lineup-saved-item:hover{background:rgba(0,0,0,0.04);}
        .lineup-saved-name{font-size:11px;color:var(--text-primary);}
        .lineup-saved-time{font-size:9px;color:var(--text-secondary);}
        .lineup-saved-actions{display:flex;gap:4px;}
        .lineup-saved-actions button{padding:2px 6px;font-size:9px;}
    `;
    document.head.appendChild(style);



    // ===================== 面板创建 =====================
    const panel = document.createElement('div');
    panel.className = 'xianxia-panel collapse';
    panel.innerHTML = `
        <div class="panel-header">
            <span class="panel-icon">🎮</span>
            <div class="panel-title">👑 喵霸之王 v${SCRIPT_VERSION}</div>
            <div class="opacity-control">
                <label for="opacity-slider">透明度：</label>
                <input type="range" id="opacity-slider" min="0" max="100" value="100">
                <span class="opacity-value">100%</span>
            </div>
        </div>
        <div class="panel-content">
            <!-- 垂直排布的功能菜单 -->
            <div style="padding: 0 10px 10px 10px;">
                <!-- 功能模块选择器 - 垂直排布 -->
                <div style="margin-bottom: 10px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 3px;">
                    <button class="task-btn" data-module="quick-tasks-sub" style="font-size: 10px; padding: 4px 2px;">🚀 日常</button>
                    <button class="task-btn" data-module="car-sub" style="font-size: 10px; padding: 4px 2px;">🏎️ 赛车</button>
                    <button class="task-btn" data-module="tower-sub" style="font-size: 10px; padding: 4px 2px;">🧗 爬塔</button>
                    <button class="task-btn" data-module="arena-sub" style="font-size: 10px; padding: 4px 2px;">⚔️ 竞技场</button>
                    <button class="task-btn" data-module="club-sub" style="font-size: 10px; padding: 4px 2px;">⚔️ 俱乐部Boss</button>
                    <button class="task-btn" data-module="upgrade-sub" style="font-size: 10px; padding: 4px 2px;">⚡ 升级</button>
                    <button class="task-btn" data-module="treasure-assist-sub" style="font-size: 10px; padding: 4px 2px;">🏆 宝库助战</button>
                    <button class="task-btn" data-module="salt-field-sub" style="font-size: 10px; padding: 4px 2px;">🏆 盐场战报</button>
                    <button class="task-btn" data-module="fishing-sub" style="font-size: 10px; padding: 4px 2px;">🎣 钓鱼</button>
                    <button class="task-btn" data-module="recruit-sub" style="font-size: 10px; padding: 4px 2px;">👥 招募</button>
                    <button class="task-btn" data-module="box-sub" style="font-size: 10px; padding: 4px 2px;">📦 宝箱</button>
                    <button class="task-btn" data-module="lineup-sub" style="font-size: 10px; padding: 4px 2px;">🎭 阵容</button>
                </div>
                
                <!-- 所有功能模块内容 -->
                <div id="quick-tasks-sub" class="module-content active">
                    <div class="task-section" id="quick-tasks-module">
                        <div class="task-header"><h4>🚀 日常</h4><div class="status">✅ 就绪</div></div>
                        <div class="daily-task-list"></div>
                        <div class="main-action-buttons">
                            <button class="task-btn other-btn" data-task="execute-daily-checked">一键执行勾选</button>
                            <button class="task-btn other-btn" data-task="claim-activity">领取活跃奖励</button>
                            <button class="task-btn" data-task="one-key-100">一键100活跃度</button>
                        </div>
                    </div>
                </div>
                
                <div id="salt-field-sub" class="module-content">
                    <div class="task-section" id="salt-field-module">
                        <div class="task-header"><h4>🏆 盐场战报</h4><div class="status" id="salt-field-status">📊 就绪</div></div>
                        <div class="task-row">
                            <label class="task-label" style="white-space: nowrap;">查询日期：</label>
                            <input type="date" id="salt-field-date" style="width: auto;">
                            <button class="task-btn" id="salt-field-query">查询战报</button>
                        </div>
                        <div id="salt-field-results" style="margin-top: 10px; max-height: 60vh; overflow-y: auto;">
                            <p style="text-align: center; color: var(--text-secondary); font-size: 12px;">请选择日期并点击查询按钮</p>
                        </div>
                        <div style="margin-top: 10px; display: none; grid-template-columns: 1fr 1fr; gap: 8px;" id="salt-field-actions">
                            <button class="task-btn other-btn" id="salt-field-export">导出战报</button>
                            <button class="task-btn other-btn" id="salt-field-summary">查看汇总</button>
                        </div>
                    </div>
                </div>
                
                <div id="car-sub" class="module-content"><div class="task-section" id="car-module">
                    <div class="task-header"><h4>🏎️ 赛车</h4><div class="status">✅ 就绪</div></div>
                    <button class="task-btn" data-task="car-query">查询赛车</button>
                    <div class="car-data-container"><table class="car-data-table" style="display:none;"><thead><tr><th>车位</th><th>品质</th><th>主要奖励</th><th>状态</th><th>操作</th></tr></thead><tbody></tbody></table></div>
                </div></div>
                
                <div id="tower-sub" class="module-content">
                    <div class="task-section" id="tower-module">
                        <div class="task-header"><h4>🧗 爬塔</h4><div class="status">✅ 就绪</div></div>
                        <button class="task-btn" data-task="tower">开始爬塔</button>
                    </div>
                </div>
                
                <div id="arena-sub" class="module-content">
                    <div class="task-section" id="arena-module">
                        <div class="task-header"><h4>⚔️ 竞技场</h4><div class="status" id="arena-status">✅ 就绪</div></div>
                        <div class="task-row"><span class="task-label">次数:</span><input type="number" id="arena-count" value="3" min="1" max="99">
                            <button class="task-btn" data-task="arena-start">随机战斗</button>
                            <button class="task-btn" data-task="arena-winrate-battle">胜率战斗</button>
                        </div>
                    </div>
                    
                    <div class="task-section" style="margin-top: 10px;" id="arena-winrate-module">
                        <div class="task-header"><h4>📊 胜率测试</h4><div class="status" id="winrate-status">✅ 准备就绪</div></div>
                        <div class="task-row"><span class="task-label">次数:</span><input type="number" id="winrate-fight-count" value="30" min="1"><button class="task-btn" id="start-winrate-btn" data-task="arena-winrate">获取对手</button></div>
                        <div id="winrate-results" style="margin-top: 10px; padding: 8px; border: 1px solid var(--item-border); border-radius: 6px; background: rgba(0,0,0,0.01); font-size: 12px; line-height: 1.4;"></div>
                    </div>
                </div>
                 
                <div id="club-sub" class="module-content"><div class="task-section" id="club-module">
                    <div class="task-header"><h4>⚔️ 俱乐部Boss</h4><div class="status">✅ 就绪</div></div>
                    <div class="task-row">
                        <span class="task-label">挑战次数:</span>
                        <div class="count-selector">
                            <button class="task-btn" data-action="decrement">-</button>
                            <span class="count-display" id="club-boss-count">2</span>
                            <button class="task-btn" data-action="increment">+</button>
                        </div>
                        <button class="task-btn" data-task="club-boss">开始挑战</button>
                    </div>
                </div></div>
                
                <div id="upgrade-sub" class="module-content"><div class="task-section" id="upgrade-module">
                    <div class="task-header"><h4>⚡ 升级</h4><div class="status">✅ 就绪</div></div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                        <button class="task-btn other-btn" data-task="starUp">武将升星</button>
                        <button class="task-btn other-btn" data-task="bookUpgrade">升级图鉴</button>
                        <button class="task-btn other-btn" data-task="collectionUpgrade">藏品图鉴升级</button>
                        <!-- 留空右侧位置，等待添加新功能 -->
                    </div>
                </div></div>
                
                <div id="treasure-assist-sub" class="module-content"><div class="task-section" id="treasure-assist-module">
                    <div class="task-header"><h4>🏆 宝库助战</h4><div class="status">✅ 就绪</div></div>
                    <div class="assist-group" style="margin-bottom: 12px;">
                        <h4 style="font-size: 13px; font-weight: 600; margin-bottom: 8px; color: var(--highlight);">选择助战层数</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 6px;">
                            <label style="font-size: 12px; display: flex; align-items: center;"><input type="checkbox" name="treasure-level" value="below_7" checked> 7层以下</label>
                            <label style="font-size: 12px; display: flex; align-items: center;"><input type="checkbox" name="treasure-level" value="7" checked> 7层</label>
                            <label style="font-size: 12px; display: flex; align-items: center;"><input type="checkbox" name="treasure-level" value="8" checked> 8层</label>
                            <label style="font-size: 12px; display: flex; align-items: center;"><input type="checkbox" name="treasure-level" value="10" checked> 10层</label>
                            <label style="font-size: 12px; display: flex; align-items: center;"><input type="checkbox" name="treasure-level" value="11" checked> 11层</label>
                            <label style="font-size: 12px; display: flex; align-items: center;"><input type="checkbox" name="treasure-level" value="13" checked> 13层</label>
                            <label style="font-size: 12px; display: flex; align-items: center;"><input type="checkbox" name="treasure-level" value="14" checked> 14层</label>
                        </div>
                    </div>
                    <div class="assist-group" style="margin-bottom: 12px;">
                        <h4 style="font-size: 13px; font-weight: 600; margin-bottom: 8px; color: var(--highlight);">助战前切换阵容</h4>
                        <label style="font-size: 12px; display: flex; align-items: center;">
                            <input type="checkbox" id="treasure-switch-team-checkbox" style="margin-right: 8px;">
                            <span>切换阵容</span>
                            <select id="treasure-team-select" disabled style="margin-left: 10px; padding: 4px; font-size: 12px; border-radius: 4px; border: 1px solid var(--item-border);">
                                <option value="1">阵容1</option>
                                <option value="2">阵容2</option>
                                <option value="3">阵容3</option>
                                <option value="4">阵容4</option>
                                <option value="5">阵容5</option>
                                <option value="6">阵容6</option>
                            </select>
                        </label>
                    </div>
                    <button class="task-btn" id="treasure-start-assist-btn" data-task="treasure-assist">开始助战</button>
                    <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--item-border); font-size: 12px; line-height: 1.5; color: var(--text-secondary);">
                        已尝试: <span id="treasure-attempted-count" style="font-weight: bold; color: var(--text-primary);">0</span> |
                        成功: <span id="treasure-success-count" style="font-weight: bold; color: var(--success);">0</span> |
                        失败: <span id="treasure-fail-count" style="font-weight: bold; color: var(--error);">0</span>
                    </div>
                    <div id="treasure-assist-log" style="margin-top: 12px; padding: 8px; font-size: 11px; line-height: 1.4; background: rgba(0,0,0,0.02); border-radius: 4px; border: 1px solid var(--item-border); max-height: 100px; overflow-y: auto;">
                        等待开始...
                    </div>
                </div></div>
                
                <div id="fishing-sub" class="module-content"><div class="task-section" id="fishing-module">
                     <div class="task-header"><h4>🎣 钓鱼</h4><div class="status">✅ 就绪</div></div>
                     <div class="task-row"><span class="task-label">普通钓鱼</span><input type="number" id="fishing-count-1" value="10" min="1"><button class="task-btn" data-task="start-fishing-1">开始</button></div>
                     <div class="task-row"><span class="task-label">高级钓鱼</span><input type="number" id="fishing-count-2" value="10" min="1"><button class="task-btn" data-task="start-fishing-2">开始</button></div>
                </div></div>
                
                <div id="recruit-sub" class="module-content"><div class="task-section" id="recruit-module">
                    <div class="task-header"><h4>👥 招募</h4><div class="status">✅ 就绪</div></div>
                    <div class="task-row"><span class="task-label">次数:</span><input type="number" id="recruit-count" value="10" min="1"><button class="task-btn" data-task="recruit">开始招募</button></div>
                </div></div>
                
                <div id="box-sub" class="module-content"><div class="task-section" id="box-module">
                    <div class="task-header"><h4>📦 宝箱</h4><div class="status">✅ 就绪</div></div>
                    <div class="task-row"><span class="task-label">木质宝箱</span><input type="number" id="box-count-2001" value="10" min="10" step="10"><button class="task-btn" data-task="open-box-2001">开启宝箱</button></div>
                    <div class="task-row"><span class="task-label">青铜宝箱</span><input type="number" id="box-count-2002" value="10" min="10" step="10"><button class="task-btn" data-task="open-box-2002">开启宝箱</button></div>
                    <div class="task-row"><span class="task-label">黄金宝箱</span><input type="number" id="box-count-2003" value="10" min="10" step="10"><button class="task-btn" data-task="open-box-2003">开启宝箱</button></div>
                    <div class="task-row"><span class="task-label">铂金宝箱</span><input type="number" id="box-count-2004" value="10" min="10" step="10"><button class="task-btn" data-task="open-box-2004">开启宝箱</button></div>
                </div></div>
                
                <div id="lineup-sub" class="module-content">
                    <div class="task-section" id="lineup-module">
                        <div class="task-header"><h4>🎭 阵容助手</h4><div class="status" id="lineup-status">✅ 就绪</div></div>
                        <div class="lineup-toolbar" style="display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px;">
                            <button class="task-btn" id="lineup-refresh" style="font-size: 10px; padding: 4px 6px;">刷新数据</button>
                            <button class="task-btn" id="lineup-save" style="font-size: 10px; padding: 4px 6px;">保存阵容</button>
                            <button class="task-btn" id="lineup-load" style="font-size: 10px; padding: 4px 6px;">已保存(<span id="lineup-count">0</span>)</button>
                            <button class="task-btn" id="lineup-export" style="font-size: 10px; padding: 4px 6px;">导出</button>
                            <input type="file" id="lineup-import-file" accept=".json" style="display: none;">
                            <button class="task-btn" id="lineup-import" style="font-size: 10px; padding: 4px 6px;">导入</button>
                        </div>
                        <div class="lineup-team-selector" style="margin-bottom: 8px;">
                            <span style="font-size: 11px; color: var(--text-secondary); margin-right: 8px;">阵容槽位:</span>
                            <div id="lineup-team-btns" style="display: inline-flex; gap: 4px;"></div>
                        </div>
                        <div id="lineup-heroes" style="display: flex; flex-wrap: wrap; gap: 6px; min-height: 60px; padding: 8px; background: rgba(0,0,0,0.02); border-radius: 6px; border: 1px solid var(--item-border);">
                            <span style="color: var(--text-secondary); font-size: 11px;">点击"刷新数据"加载阵容</span>
                        </div>
                        <div id="lineup-saved-list" style="margin-top: 8px; max-height: 200px; overflow-y: auto; display: none;">
                            <div style="font-size: 11px; color: var(--text-secondary); padding: 4px 0; border-bottom: 1px solid var(--item-border); margin-bottom: 4px;">已保存的阵容：</div>
                            <div id="lineup-saved-items"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(panel);

    // ===================== 答题题库 =====================
     const tiku = {
    '《三国演义》中，「大意失街亭」的是马谩？': 1,
    '《三国演义》中，「挥泪斩马谩」的是孙权？': 2,
    '《三国演义》中，「火烧博望坡」的是庞统？': 2,
    '《三国演义》中，「火烧藤甲兵」的是徐庶？': 2,
    '《三国演义》中，「千里走单骑」的是赵云？': 2,
    '《三国演义》中，「温酒斩华雄」的是张飞？': 2,
    '《三国演义》中，关羽在长坂坡「七进七出」？': 2,
    '《三国演义》中，刘备三顾茅庐请诸葛亮出山？': 1,
    '《三国演义》中，孙权与曹操「煮酒论英雄」？': 2,
    '《三国演义》中，提出「隆中对」的是诸葛亮？': 1,
    '《三国演义》中，夏侯杰在当阳桥被张飞吓死？': 1,
    '《三国演义》中，张飞在当阳桥厉吼吓退曹军？': 1,
    '《三国演义》中，赵云参与了「三英战吕布」？': 2,
    '《三国演义》中，赵云参与了「桃园三结义」？': 2,
    '《三国演义》中唯一正式上过战场的女子是祝融夫人？': 1,
    '《三国志》中，华雄被孙坚枭首？': 1,
    '《三国志》中记载，「草船借箭」的是诸葛亮？': 2,
    '「闭月」是貂蝉的代称？': 1,
    '「常胜将军」指代赵云？': 1,
    '「赤壁之战」中是黄盖建策火攻？': 1,
    '「官渡之战」中袁绍获胜？': 2,
    '「郭嘉不死卧龙不出」出自三国典故？': 1,
    '「曲有误，周郎顾」表达了周瑜不懂音律？': 2,
    '「三姓家奴」是指飞将吕布？': 1,
    '「士别三日」形容吕蒙笃志力学？': 1,
    '「吴下阿蒙」即指吕蒙？': 1,
    '「小菜一碟」指的是张飞吃豆芽？': 1,
    '「羞花」是貂蝉的代称？': 2,
    '「荀令留香」是指荀或厨艺高超？': 2,
    '「与曹操交手而不死，能败诸葛亮而自活」是指司马懿？': 1,
    '「张辽止啼」指张辽和善，善于哄孩子？': 2,
    '「总角之好」用于形容周瑜与孙策的交情？': 1,
    '拜将封侯的董卓为东汉忠臣？': 2,
    '宝马良驹赤兔的主人不包括吕布？': 2,
    '蔡文姬擅长音律？': 1,
    '曹仁被称为「天人将军」？': 1,
    '曹仁是曹操的儿子？': 2,
    '成语「水淹七军」与庞统有关？': 2,
    '大乔为孙策之妻？': 1,
    '典故「胆大如斗」与姜维有关？': 1,
    '典故「舌战群儒」与周瑜有关？': 2,
    '典故「杏林圣手」出自华佗？': 2,
    '典故「英雄难过美人关」出自「吕布与貂蝉」？': 1,
    '典韦力大过人，被称为「古之恶来」？': 1,
    '典韦善用的武器包括「大双戟」？': 1,
    '典韦是腹隐机谋的知名谋士？': 2,
    '貂蝉的「美人计」用于离间董卓和吕布？': 1,
    '东汉末年国色美女小乔为周瑜之妻？': 1,
    '董卓曾收吕布为义子？': 1,
    '董卓为曹操帐下大将？': 2,
    '甘宁被称为江表之虎臣？': 1,
    '甘宁为魏国名将？': 2,
    '甘宁因「少有气力，好游侠」，被称为「锦帆贼」？': 1,
    '公孙瓒别名「白马将军」？': 1,
    '公孙瓒击败袁绍，致袁绍引火自焚？': 2,
    '公孙瓒因数次「大破黄巾」而威名大震？': 1,
    '郭嘉被史籍称为「才策谋略，世之奇士」？': 1,
    '郭嘉为孙策帐下谋士？': 2,
    '合肥之战中，张辽以少胜多，威震江东？': 1,
    '华佗被称为「外科鼻祖」？': 1,
    '华佗因遭曹操怀疑，下狱被铂问致死？': 1,
    '华佗与董奉、张仲景并称为「建安三神医」？': 1,
    '华雄是奇谋百出的军事战略家？': 2,
    '华雄效力于诸葛亮？': 2,
    '贾诩曾任魏国最高军事长官「太尉」？': 1,
    '贾诩为曹操帐下的主要谋士之一？': 1,
    '贾诩献离间计成功瓦解马超、韩遂？': 1,
    '刘备是三国时期蜀汉「五虎上将」之一？': 2,
    '鲁肃为谋士，效力于蜀国？': 2,
    '民间，张飞被尊为「屠宰业祖师」？': 1,
    '民间游戏「华容道」是以三国为背景的游戏？': 1,
    '明教以张角为教祖？': 1,
    '三国时期，五虎上将之首是黄忠？': 2,
    '三国时期曹操一生未称帝？': 1,
    '三国时期的吴国由曹操建立？': 2,
    '司马懿曾称帝？': 2,
    '司马懿为曹操谋臣？': 1,
    '算无遗策的贾诩为吴国谋士？': 2,
    '孙策曾「一统江东」？': 1,
    '孙策死于「赤壁之战」？': 2,
    '太史慈曾为救孔融单骑突围向刘备求援？': 1,
    '太史慈弦不虚发，被称为「神射手」？': 1,
    '太史慈终效力于刘备？': 2,
    '威振天下的董卓被吕布诛杀？': 1,
    '夏侯渊天生独眼？': 2,
    '夏侯渊与夏侯惇是父子？': 2,
    '徐晃曾「击破关羽，解樊城之围」？': 1,
    '荀或被称为「王佐之才」？': 1,
    '颜良被关羽斩杀？': 1,
    '颜良被孔融评价「勇冠三军」？': 1,
    '颜良在官渡之战中战胜曹操大军？': 2,
    '以胆气著称的吕蒙效力于刘备？': 2,
    '袁绍战胜公孙瓒，统一河北？': 1,
    '张飞与关羽被并称为「万人敌」？': 1,
    '张角为黄巾起义首领之一？': 1,
    '张角因战胜黄巾军而声名大噪？': 2,
    '赵云与关羽、张飞「桃园结义」？': 2,
    '赵云与关羽、张飞并称「燕南三士」？': 1,
    '著名的「官渡之战」由袁绍发起？': 1,
    '甄宓曾为袁绍之妻？': 2,
    '甄宓为魏文帝曹丕妻子？': 1,
    '周瑜逝世后，鲁肃代周瑜职务？': 1,
    '《三国演义》中，「过五关斩六将」的武将是关羽？': 1,
    '《三国演义》中，「火烧藤甲兵」的是诸葛亮？': 1,
    '《三国演义》中，「三气周瑜」的是司马懿？': 2,
    '《三国演义》中，「三英战吕布」发生在虎牢关？': 1,
    '《三国演义》中，「身在曹营心在汉」的是刘备？': 2,
    '《三国演义》中，「桃园三结义」中的桃园是张飞的住所？': 1,
    '《三国演义》中，「万事俱备，只欠东风」说的是赤壁之战？': 1,
    '《三国演义》中，败走麦城的是张飞？': 2,
    '《三国演义》中，被称为「大耳贼」的是曹操？': 2,
    '《三国演义》中，被称为「奸雄」的是司马懿？': 2,
    '《三国演义》中，被称为「诸葛村夫」的是诸葛亮？': 1,
    '《三国演义》中，被追杀时「割须断袍」的是马超？': 2,
    '《三国演义》中，曹操赤壁兵败后是曹仁率军接应的？': 1,
    '《三国演义》中，称号「卧龙」的是诸葛亮？': 1,
    '《三国演义》中，持方天画戟的武将是吕布？': 1,
    '《三国演义》中，持青龙偃月刀的武将是关羽？': 1,
    '《三国演义》中，单刀赴会的是赵云？': 2,
    '《三国演义》中，发明「木牛流马」的是诸葛亮？': 1,
    '《三国演义》中，关羽曾一边「刮骨疗毒」一边与将领饮酒？': 2,
    '《三国演义》中，火烧连营大败蜀军的将领是诸葛亮？': 2,
    '《三国演义》中，吕布称号「关内侯」？': 2,
    '《三国演义》中，庞统的称号是「幼麟」？': 2,
    '《三国演义》中，七擒孟获的是司马懿？': 2,
    '《三国演义》中，为关羽「刮骨疗毒」的医生是张仲景？': 2,
    '《三国演义》中，要为曹操做开颅手术的是华佗？': 1,
    '《三国演义》中，赵云的妻子是马超的姝妹马云禄？': 2,
    '《三国演义》中，赵云在「赤壁之战」中救出阿斗？': 2,
    '《三国演义》中，甄姬曾为袁绍之子袁熙的夫人？': 1,
    '《三国演义》中，中诸葛亮「空城计」的是曹操？': 2,
    '《三国演义》中，诸葛亮的「空城计」是为了阻挡曹操大军？': 2,
    '《三国演义》中，祝融夫人被马超活捉？': 2,
    '《三国演义》中，祝融夫人的丈夫为诸葛亮？': 2,
    '《三国演义》中，祝融夫人擅长的暗器是飞针？': 2,
    '「铜雀春深锁二乔」指的是火乔和小乔吗？': 1,
    '「文姬归汉」指的是蔡文姬从匈奴回到中原吗？': 1,
    '白马义从是赵云的部下？': 2,
    '蔡文姬是被曹操赎回中原的吗？': 1,
    '黄月英是诸葛亮的妻子？': 1,
    '庞统和周瑜并称为「卧龙凤雏」？': 2,
    '庞统是刘备的谋士吗？': 1,
    '三国时期，董卓曾想和孙坚结成亲家？': 1,
    '三国时期，公孙瓒和刘备是师兄弟关系？': 1,
    '三国时期，姜维始终都是蜀国的将领？': 2,
    '三国时期，姜维在诸葛亮病逝后成为蜀国丞相？': 2,
    '三国时期，十八路诸侯讨董后，孙坚率军攻入洛阳？': 1,
    '三国时期，司马懿经常练习「五禽戏」？': 1,
    '三国时期，孙策建立了吴国？': 1,
    '三国时期，孙坚中箭而亡？': 1,
    '三国时期，赵云无一败绩？': 2,
    '《出师表》是诸葛亮写给刘禅的吗？': 1,
    '《三国演义》中，「阿斗」是赵云的儿子？': 2,
    '《三国演义》中，「宁教我负天下人，休教天下人负我」出自刘备之口？': 2,
    '《三国演义》中，「虽未谱金兰，情谊比桃园」说的是赵云？': 1,
    '《三国演义》中，「五虎上将」里没有魏延？': 1,
    '《三国演义》中，「一个愿打一个愿挨」形容的是周瑜与黄忠？': 2,
    '《三国演义》中，被称为「智绝」的是刘备？': 2,
    '《三国演义》中，曹操让士兵们想象柠檬来止渴？': 2,
    '《三国演义》中，关羽，字「云长」？': 1,
    '《三国演义》中，关羽的坐骑是「绝影」？': 2,
    '《三国演义》中，关羽为了离开曹操的麾下，达成了「过五关，斩六将」的壮举。': 1,
    '《三国演义》中，郭嘉遗计定辽东。': 1,
    '《三国演义》中，黄忠在定军山击杀了曹魏将领夏侯渊。': 1,
    '《三国演义》中，刘备，字「孟德」？': 2,
    '《三国演义》中，刘备的专属武器名为「青龙偃月刀」？': 2,
    '《三国演义》中，马超有「花马超」的称呼。': 2,
    '《三国演义》中，呢称为「阿斗」的是刘备？': 2,
    '《三国演义》中，司马昭是司马懿的父亲？': 2,
    '《三国演义》中，死于「落凤坡」的名将是庞统？': 1,
    '《三国演义》中，宣称自己会「梦中杀人」的是曹操？': 1,
    '《三国演义》中，张飞的专属武器名为「丈八蛇矛」？': 1,
    '《三国演义》中，赵云曾孤胆救黄忠。': 1,
    '《三国演义》中，诸葛亮，字「孔明」？': 1,
    '《三国演义》中，诸葛亮发明了「诸葛连弩」？': 1,
    '《三国演义》中，诸葛亮挥泪斩了马超？': 2,
    '「白帝城托孤」指的是刘备将自己的儿子托付给赵云？': 2,
    '「单刀赴会」是诸葛亮邀请关羽前往的。': 2,
    '「扶不起的阿斗」指的是刘禅？': 1,
    '「割须弃袍」发生于曹操和马超交战时。': 2,
    '「黄巾起义」被看做三国时代的开端吗？': 1,
    '「孔明灯」在古代曾用于传递军情？': 1,
    '「乐不思蜀」指的是刘禅？': 1,
    '「衣带诏」事发后曹操派军讨伐刘备？': 1,
    '曹操被评价为「治世之能臣，乱世之奸雄」。': 1,
    '典故妄自菲薄出自诸葛亮的《前出师表》？': 1,
    '郭嘉被曹操称为「吾之子房」。': 2,
    '郭嘉是由贾诩推荐给曹操，并加入了曹操麾下。': 2,
    '汉献帝自愿禅让帝位给丞相曹丕？': 2,
    '华佗使用「麻沸散」是世界医学史上应用全身麻醉进行手术治疗的最早记载？': 1,
    '华佗有自身编撰的医书流传下来。': 2,
    '刘备曾自称「汉中王」？': 1,
    '刘备称帝后不久就亲自率军伐吴？': 1,
    '刘备少年时以织席贩履为生？': 1,
    '挟天子以令诸侯的是曹操？': 1,
    '荀或与同为曹操麾下的荀攸是叔侄关系。': 1,
    '袁术曾经称帝但最后被刘备、朱灵军截道，呕血而死？': 1,
    '在魏蜀吴三国中，吴国是最晚建立的吗？': 1,
    '周泰是受到孙权的招揽加入了吴国。': 2,
    '周泰在归顺孙策之前在江中劫掠为生。': 1,
    '诸葛亮共北伐五次，第五次时病逝于五丈原？': 1,
    '《咸鱼之王》里咸将蔡文姬只能通过开宝箱获取？': 1,
    '《咸鱼之王》里「咸神火把」的持续时间为30分钟？': 1,
    '《咸鱼之王》里「木质宝箱」每开一个可以获取1宝箱积分？': 1,
    '《咸鱼之王》里每位玩家每日可以进行三次「免费点金」？': 1,
    '《咸鱼之王》里鱼缸位于玩家的「客厅」界面内？': 1,
    '《咸鱼之王》里「咸神门票」可以用于参加竞技场战斗？': 1,
    '《咸鱼之王》里「梦魇水晶」无法重生，只能通过无损换将置换到其他咸将身上？': 1,
    '《咸鱼之王》里「龙鱼·八卦」是咸将黄月英的专属鱼灵？': 2,
    '《咸鱼之王》里「万能红将碎片」可以开出蔡文姬的碎片吗？': 2,
    '《咸鱼之王》里好友的「客厅」内会随机刷出钻石、白银、普通三种盐罐？': 2,
    '《咸鱼之王》里「招募令」可以招募到咸将关银屏？': 2,
    '《咸鱼之王》里有「万能紫将碎片」？': 2,
    '《咸鱼之王》里咸将的专属鱼都有「龙鱼」前缀。': 1,
    '《咸鱼之王》里「青铜宝箱」每次开启可以获取到10宝箱积分？': 1,
    '《咸鱼之王》里咸将分为四个阵营？': 1,
    '《咸鱼之王》里咸将貂蝉是「群雄」阵营的。': 1,
    '《咸鱼之王》里咸将貂蝉的主动技能可以减少敌人怒气值。': 1,
    '《咸鱼之王》里「灯神挑战」每天可以免费获取3个「扫荡魔毯」。': 1,
    '《咸鱼之王》里同种类盐罐同时只能占据一个。': 1,
    '《咸鱼之王》里有「白银宝箱」。': 2,
    '《咸鱼之王》中升级俱乐部「高级科技」时需要先点满对应职业的「基础科技」。': 1,
    '《咸鱼之王》里咸将诸葛亮的主动技能「星落」有控制效果。': 2,
    '《咸鱼之王》里咸将黄月英的职业是法师。': 2,
    '《咸鱼之王》里开启「木质宝箱」有概率获取金砖。': 2,
    '《咸鱼之王》里咸将姜维可以同时攻击全部敌人。': 2,
    '《咸鱼之王》里只要咸将貂蝉在场，吕布就不会阵亡。': 2,
    '《咸鱼之王》里鱼灵「惊涛」无法将受到的持续伤害效果分5回合扣除。': 1,
    '《咸鱼之王》里开启「钻石宝箱」时，不会获得宝箱积分。': 1,
    '《咸鱼之王》「捕获」玩法中，每进行十次高级捕获必出稀有鱼灵。': 1,
    '《咸鱼之王》「盐场争霸」中，可以通过消耗20金砖来加速行军。': 1,
    '《咸鱼之王》里咸将星级在达到21星时，即可获得「机甲皮肤」。': 1,
    '《咸鱼之王》里宝箱积分达1000分时，可一键领取累计积分奖励宝箱。': 1,
    '《咸鱼之王》里俱乐部团长连续7天未登录，团长职位将自动转让其他成员。': 1,
    '《咸鱼之王》里「玩具」每周有一次免费无损转换的机会。': 1,
    '《咸鱼之王》「灯神挑战」内，每个阵营中有15层可挑战的关卡。': 1,
    '《咸鱼之王》「咸神竞技场」中，每日可以免费进行3次挑战。': 1,
    '《咸鱼之王》重复攻打击杀过的「俱乐部BOSS」，无法再次获得排名奖励。': 1,
    '《咸鱼之王》已附身的鱼灵仍会在「鱼缸」中显示。': 2,
    '《咸鱼之王》「普通鱼竿」免费捕获的刷新时间为6个小时。': 2,
    '《咸鱼之王》「每日咸王考验」中，共有4个不同BOSS。': 2,
    '「孔融让梨」的故事讲的是孔融小小年纪便有谦让的美德？': 1,
    '成语「初出茅庐」出自《三国演义》？': 1,
    '「三家归晋」结束了汉末三国时期以来的割据混战的局面？': 1,
    '《三国演义》中，「虎女焉能配犬子」一句中，虎女指的是关羽之女。': 1,
    '「莫作孔明择妇，正得阿承丑女」说的是诸葛亮的择偶标准。': 1,
    '《三国演义》中，许褚跟许攸是兄弟。': 2,
    '俗语「赔了夫人又折兵」中的夫人是小乔。': 2,
    '「赔了夫人又折兵」的上半句为「孔明妙计安天下」。': 2,
    '四大美女中「落雁」说的是被匈奴所掳的蔡文姬。': 2,
    '「大丈夫何患无妻」一典故出自《三国演义》中的赵云之口？': 1,
    '《咸鱼之王》中，招募界面的NPC名字是「猫婆婆」？': 1,
    '《咸鱼之王》中，「每日任务」重置时间为每日0点？': 1,
    '《咸鱼之王》中，「每日任务」重置时间为每日8点？': 2,
    '《咸鱼之王》中，每位玩家每日有一次免费刷新「黑市」的机会？': 1,
    '《咸鱼之王》中，每位玩家每日有三次免费刷新「黑市」的机会？': 2,
    '《咸鱼之王》中，每消耗20个「普通鱼竿」可以免费获取1个「黄金鱼竿」？': 1,
    '《咸鱼之王》中，每消耗10个「普通鱼竿」可以免费获取1个「黄金鱼竿」？': 2,
    '《咸鱼之王》中，副本「每日咸王考验」累计伤害奖励上限为1亿？': 2,
    '《咸鱼之王》中，副本「每日咸王考验」累计伤害奖励上限为5亿？': 1,
    '《咸鱼之王》中，副本「每日咸王考验」累计伤害奖励上限为10亿？': 2,
    '《咸鱼之王》中，道具「珍珠」可以在「神秘商店」使用？': 1,
    '《咸鱼之王》中，鱼灵「黄金锦鲤」可在「神秘商店」中消耗珍珠兑换？': 1,
    '《咸鱼之王》中，玩家每次占领「盐罐」会消耗10点「能量」': 1,
    '《咸鱼之王》中，玩家每次占领「盐罐」会消耗1点「能量」': 2,
    '《咸鱼之王》中，一个「俱乐部」最多容纳30位成员？': 1,
    '《咸鱼之王》中，1个「俱乐部」最多有2位副团长？': 1,
    '《咸鱼之王》中，玩家可在「图鉴」内可查看满级咸将信息？': 1,
    '《咸鱼之王》中，「月度活动」每月刷新1次？': 1,
    '《咸鱼之王》中，「每日任务」中日活跃积分达到80的奖励为钻石宝箱？': 2,
    '《咸鱼之王》中，「每日任务」中日活跃积分达到100的奖励为招募令？': 1,
    '《咸鱼之王》中，游戏内有金色鱼灵「黄金鲸鱼」？': 2,
    '《咸鱼之王》中，玩家可通过「咸将塔」玩法获取「珍珠」道具？': 2,
    '《咸鱼之王》中，月度「捕获达标」活动达成相应目标后可以获得珍珠。': 1,
    '《咸鱼之王》中，月度「捕获达标」活动达成相应目标后可以获得万能红将碎片。': 2,
    '《咸鱼之王》中，咸将的四个阵营分别为魏、蜀、吴、群雄。': 1,
    '《咸鱼之王》中，除了咸将外，其余的怪物都没有职业。': 1,
    '《咸鱼之王》中，「灯神挑战」不同的阵营挑战内，只能上阵对应阵营的咸将。': 1,
    '《咸鱼之王》中，精铁可以直接用金砖购买。': 1,
    '《咸鱼之王》中，进阶石可以直接使用金砖购买。': 1,
    '《咸鱼之王》中，「招募」可以有概率获得红色武将。': 1,
    '《咸鱼之王》中，贾诩为吴国阵营咸将？': 2,
    '《咸鱼之王》中，每日可以免费招募一次。': 1,
    '《咸鱼之王》中，「每日咸王考验」可以挑战多次。': 1,
    '《咸鱼之王》中，蔡文姬是红色武将。': 2,
    '《咸鱼之王》中，「咸王梦境」为每日开放。': 2,
    '《咸鱼之王》中，「咸王梦境」周二会开放。': 2,
    '《咸鱼之王》中，姜维攻击后可以获得护盾。': 2,
    '《咸鱼之王》中，俱乐部人数没有上限。': 2,
    '《三国演义》中，「怒打督邮」的是张飞。': 1,
    '祝融夫人是《三国演义》虚构人物。': 1,
    '《三国演义》中，「拔矢啖睛」的是夏侯惇。': 1,
    '《三国演义》中，「拔矢啖睛」的是夏侯渊。': 2,
    '《三国演义》中，「曹操献刀」本是要刺杀董卓。': 1,
    '《三国演义》中，许攸被许褚所杀。': 1,
    '《咸鱼之王》中，捕获一次最多可以使用10个鱼竿。': 1,
    '《咸鱼之王》中，捕获一次最多可以使用10个鱼竿': 1,
    '《咸鱼之王》中，「咸鱼大冲关」每周任务是周一0点重置。': 1,
    '《咸鱼之王》中，「咸鱼大冲关」每周任务是周一8点重置。': 2,
    '《咸鱼之王》中，挂机奖励加钟，最多可以有5名好友助力。': 2,
    '《咸鱼之王》中，挂机奖励加钟，最多可以有4名好友助力。': 1,
    '《咸鱼之王》中，每日6点重置点金次数。': 2,
    '《咸鱼之王》中，「俱乐部」每日签到可以获得「军团币」？': 1,
    '《咸鱼之王》中，「黑市」每日0点自动刷新商品？': 1,
    '《咸鱼之王》中，「黑市」每日8点自动刷新商品？': 2,
    '《咸鱼之王》中，可以使用「珍珠」兑换「万能红将碎片」？': 1,
    '《咸鱼之王》中，「咸神门票」可以通过「金砖」进行购买？': 1,
    '《咸鱼之王》中，「灯神挑战」内分为四个阵营？': 1,
    '《咸鱼之王》中，玩家的「勋章墙」内最多展示4个「徽章」？': 1,
    '《咸鱼之王》中，「主公」达到4001级开启「玩具」玩法？': 1,
    '《咸鱼之王》中，「玩具」需要花费「扳手」进行激活？': 1,
    '《咸鱼之王》中，「咸王梦境」每成功通过十层可以遇到一次梦境商人？': 1,
    '《咸鱼之王》中，挑战「咸将塔」需要花费「小鱼干」？': 1,
    '《咸鱼之王》中，「小鱼干」可以通过「金砖」进行购买？': 1,
    '《咸鱼之王》中，「招募」无法获得咸将吕玲绮。': 1,
    '《咸鱼之王》中，「灯神挑战」的奖励包括「珍珠」？': 2,
    '《咸鱼之王》中，「咸王梦境」中的梦境调料「普通盐瓶」可以恢复咸将怒气？': 2,
    '《咸鱼之王》中，进阶石可以通过参与「咸将塔」玩法获取。': 1,
    '《咸鱼之王》中，「扳手」在通关主线7001关后可以通过挂机奖励获得。': 1,
    '《咸鱼之王》中，「军团币」可以用于升级「俱乐部科技」？': 1,
    '《咸鱼之王》中，装备最多可以开到5个淬炼孔位？': 1,
    '《咸鱼之王》中，「青铜火把」会为主线战斗中上阵的咸将增加5%攻击？': 1,
    '《咸鱼之王》中，「木材火把」会使主线战斗以1.5倍速进行？': 1,
    '《咸鱼之王》中，道具「金砖」可以用于在「黑市」中购买物品？': 1,
    '《咸鱼之王》中，装备中的坐骑会为咸将提供防御加成？': 2,
    '《咸鱼之王》中，攻打「俱乐部BOSS」后可以获得皮肤币奖励？': 2,
    '《咸鱼之王》中，咸将皮肤可以使用「军团币」来进行兑换？': 2,
    '《咸鱼之王》中，咸将的等级上限为2000级？': 2,
    '《咸鱼之王》中，咸将「张星彩」属于群雄阵营？': 2,
    '《咸鱼之王》中，咸将「颜良」属于魏国阵营？': 2,
    '《咸鱼之王》中，「招募」无法获得咸将关银屏。': 1,
    '《咸鱼之王》俱乐部中，每日最多可以攻打4次「俱乐部BOSS」。': 1,
    '《咸鱼之王》中，俱乐部团长无法退出俱乐部。': 1,
    '《咸鱼之王》中，主动退出俱乐部12小时后才可以加入新的俱乐部。': 1,
    '《咸鱼之王》中，装备中的铠甲会为咸将提供血量加成？': 1,
    '《咸鱼之王》中，红色咸将的觉醒技能需要咸将达到一定星级才能解锁。': 1,
    '《咸鱼之王》中，布阵时，前排可上阵2名咸将，后排可上阵3名咸将。': 1,
    '《咸鱼之王》竞技场中，未对防守阵容进行设置时，将默认使用主线阵容。': 1,
    '《咸鱼之王》中，「邮件」最长保存30天。': 1,
    '《咸鱼之王》中，「邮件」最长保存10天。': 2,
    '《咸鱼之王》中，「淬炼」可能出现的属性共21种。': 1,
    '《咸鱼之王》中，「俱乐部BOSS」被击败后会按照玩家造成的总伤害排名发放排名奖励。': 1,
    '《咸鱼之王》中，晚上23时仍可以进行竞技场战斗。': 2,
    '《咸鱼之王》中，开启「省电模式」将停止主线关卡战斗。': 2,
    '鲁肃，字「子敬」。': 1,
    '蔡文姬，本名蔡琰？': 1,
    '「池中之物」一词出自《三国志》中周瑜之口？': 1,
    '《咸鱼之王》中，装备中的头冠会为咸将提供防御加成？': 1,
    '《咸鱼之王》中，「咸神火把」会为主线战斗中上阵的咸将增加15%攻击？': 1,
    '《咸鱼之王》中，「咸神火把」与「青铜火把」均会使主线战斗以2倍速进行？': 1,
    '刘表是刘备的次子？': 2,
    '「望梅止渴」是周瑜带队行军时发生的故事？': 2,
    '《咸鱼之王》中，「扳手」可以在「黑市」中花费「金砖」获取？': 1,
    '《咸鱼之王》中，在「盐锭商店」中可以花费「盐锭」兑换到「皮肤币」？': 1,
    '《咸鱼之王》中，月赛助威截止后，未使用的「拍手器」会被回收？': 1,
    '《咸鱼之王》中，「咸鱼大冲关」单局累计答对10题可获取10个「招募令」？': 1,
    '《咸鱼之王》中，通行证「竞技经验」不需要邮件领取，直接发放给玩家？': 1,
    '《咸鱼之王》中，「俱乐部排位赛」的段位一共有7种？': 1,
    '《咸鱼之王》中，「阵营光环」上阵任意3个同阵营的武将就能生效。': 2,
    '《咸鱼之王》中，月度活动「捕获达标」达标奖励包含道具「金砖」？': 1,
    '《咸鱼之王》中，俱乐部的「团长」和「副团长」可以选择「排位赛」出战成员？': 1,
    '《咸鱼之王》中，玩家每日可在「灯神挑战」中挑战10次？': 1,
    '《咸鱼之王》中，咸将「曹仁」的职业是「肉盾」？': 1,
    '《咸鱼之王》中，「彩玉」可以花费「金币」进行兑换？': 2,
    '《咸鱼之王》中，在「助威商店」中可以花费「助威币」兑换到「万能红将碎片」？': 2,
    '《咸鱼之王》中，月度活动「咸神争霸」达标奖励包含道具「珍珠」？': 2,
    '《咸鱼之王》中，在「黑市」可以通过「金砖」兑换「钻石宝箱」？': 2,
    '《咸鱼之王》中，咸将「蔡文姬」属于魏国阵营？': 1,
    '《咸鱼之王》中，可以通过「万能红将碎片」开出「贾诩碎片」？': 1,
    '《咸鱼之王》中，「咸王梦境」玩法在通关1000关后开放？': 1,
    '《咸鱼之王》中，「灯神挑战」中，每阵营前五层的首通奖励均为精铁和进阶石？': 1,
    '《咸鱼之王》中，「咸鱼大冲关」内累计答对30道题目可获得「金鱼公主」皮肤？': 1,
    '《咸鱼之王》中，「咸鱼大冲关」内完成20次大冲关任务可获得「马头咸鱼」皮肤？': 1,
    '《咸鱼之王》中，「金币礼包」可以通过「捕获」玩法获取？': 1,
    '《咸鱼之王》中，可以通过「图鉴」查看咸将满级后的技能效果？': 1,
    '《咸鱼之王》中，攻打「每日咸王考验」内的「癫癫蛙」BOSS可获得招募令。': 1,
    '《咸鱼之王》中，可以通过「万能橙将碎片」开出「蔡文姬碎片」？': 2,
    '《咸鱼之王》中，通过「高级捕获」可以获得黄金鱼灵「利刃」？': 2,
    '《咸鱼之王》中，咸将星级达到30级，可以觉醒第二技能？': 2,
    '《咸鱼之王》中，咸将「黄月英」的职业为「法师」？': 2,
    '《咸鱼之王》中，咸将「孙策」的职业为「战士」？': 2,
    '《咸鱼之王》中，开启「晶石福袋」可以获得「进阶石」？': 2,
    '《三国演义》中，「大丈夫生于乱世，当带三尺剑立不世之功」，是太史慈所说。': 1,
    '《咸鱼之王》中，「咸将塔」每通关第10层，会给10个「小鱼干」。': 1,
    '《咸鱼之王》中，「每日咸王考验」有10层伤害达标奖励。': 1,
    '《咸鱼之王》中，「巅峰竞技场」前100名，可登上「巅峰王者榜」。': 1,
    '《咸鱼之王》中，激活「终身卡」，可以使挂机时间增加2小时。': 1,
    '《咸鱼之王》中，激活「月卡」，可以使挂机时间增加2小时。': 1,
    '《咸鱼之王》中，「咸神竞技场」内共分为六个段位。': 1,
    '《咸鱼之王》中，「灯神挑战」每日0点刷新挑战次数。': 1,
    '《咸鱼之王》中，若「签到」当日登录未领取，后续登录时可以一并领取。': 1,
    '《咸鱼之王》中，激活「终身卡」，挂机金币收益增加10%。': 1,
    '《咸鱼之王》中，激活「周卡」，挂机金币收益增加10%。': 1,
    '《咸鱼之王》中，「签到」领取30次奖励内容后，奖励内容会进行刷新。': 1,
    '《咸鱼之王》中，激活「月卡」，挂机金币收益增加10%。': 2,
    '《咸鱼之王》中，「竞技场」每周结算时，巅峰场玩家均可获得「巅峰王者徽章」。': 2,
    '《咸鱼之王》中，「周卡」激活，可以使挂机时间增加2小时。': 2,
    '《咸鱼之王》中，咸将装备的等级无法超「主公阿咸」的等级。': 1,
    '《咸鱼之王》中，开启「金币礼包」获取的金币与挂机奖励有关。': 1,
    '《咸鱼之王》中，挑战「咸将塔」消耗的小鱼干在通过当前塔后会获得10个。': 1,
    '《咸鱼之王》中，「梦魇水晶」的属性需要佩戴咸将达到701级才会生效。': 1,
    '《咸鱼之王》中，咸将达到700级并进阶后可以激活自身全部基础技能。': 1
  };

    // ===================== 通用工具函数 =====================
    const SharedUtils = {
        showtip(text, type = 'info') {
            const tip = document.createElement('div'); tip.className = `gvh-toast ${type}`; tip.innerText = text;
            document.body.appendChild(tip);
            setTimeout(() => tip.remove(), 3000);
        },
        async sendCommand(cmd, params = {}) {
            if (!window.ws?.sendAsync) {
                this.showtip('错误：WebSocket连接不可用', 'error');
                throw new Error('WebSocket connection not available');
            }
            try { return await window.ws.sendAsync({ ack: 0, cmd, params, seq: Date.now(), time: Date.now() }); }
            catch (error) { this.showtip(`命令发送失败: ${error.message}`, 'error'); throw error; }
        },
        delay: (timeout) => new Promise(resolve => setTimeout(resolve, timeout * 1000)),
        getFormatDate: (ts) => {
            const date = new Date(ts);
            date.setHours(date.getHours() + 8);
            return date;
        }
    };

    // ===================== 盐场战报模块 =====================
    const SaltFieldModule = {
        currentData: null,
        currentDate: '',
        
        init() {
            // 设置默认日期为上星期六
            const dateInput = document.getElementById('salt-field-date');
            if (dateInput) {
                dateInput.value = this.getLastSaturdayString();
            }
            
            // 添加事件监听器
            const queryBtn = document.getElementById('salt-field-query');
            if (queryBtn) {
                queryBtn.addEventListener('click', () => this.queryWarRecords());
            }
            
            const exportBtn = document.getElementById('salt-field-export');
            if (exportBtn) {
                exportBtn.addEventListener('click', () => this.exportWarRecords());
            }
            
            const summaryBtn = document.getElementById('salt-field-summary');
            if (summaryBtn) {
                summaryBtn.addEventListener('click', () => this.showSummary());
            }
        },
        
        getLastSaturdayString() {
            const today = new Date();
            const dow = today.getDay(); // 0=Sun ... 6=Sat
            let sub = 0;
            if (dow === 6) sub = 0;
            else if (dow === 0) sub = 1;
            else sub = dow + 1;
            const target = new Date(today);
            target.setDate(today.getDate() - sub);
            const y = target.getFullYear();
            const m = String(target.getMonth() + 1).padStart(2, '0');
            const d = String(target.getDate()).padStart(2, '0');
            return `${y}-${m}-${d}`;
        },
        
        formatDateForAPI(dateStr) {
            return dateStr.replace(/-/g, '/');
        },
        
        async queryWarRecords() {
            const statusEl = document.getElementById('salt-field-status');
            const resultsEl = document.getElementById('salt-field-results');
            const actionsEl = document.getElementById('salt-field-actions');
            
            if (!statusEl || !resultsEl || !actionsEl) return;
            
            statusEl.textContent = '🔍 查询中...';
            resultsEl.innerHTML = '<p style="text-align: center; color: var(--text-secondary); font-size: 12px;">正在查询战绩...</p>';
            actionsEl.style.display = 'none';
            
            try {
                const dateInput = document.getElementById('salt-field-date');
                if (!dateInput) throw new Error('日期输入框未找到');
                
                this.currentDate = dateInput.value;
                const dateStr = this.formatDateForAPI(this.currentDate);
                
                // 发送API请求获取战报数据
                const result = await SharedUtils.sendCommand('legionwar_getdetails', { date: dateStr });
                
                // 尝试从不同位置获取数据
                const list = result?.roleDetailsList || 
                            result?._rawData?.roleDetailsList || 
                            result?.body?.roleDetailsList || 
                            result?.data?.roleDetailsList || [];
                
                this.currentData = list;
                
                if (!list || list.length === 0) {
                    resultsEl.innerHTML = '<p style="text-align: center; color: var(--text-secondary); font-size: 12px;">暂无战绩数据</p>';
                } else {
                    // 按击杀数排序
                    const sortedList = [...list].sort((a, b) => 
                        (Number(b?.winCnt || 0) - Number(a?.winCnt || 0))
                    );
                    
                    // 渲染战报列表
                    const rows = sortedList.map((m, idx) => {
                        const name = m?.name || m?.roleName || m?.nickname || '-';
                        const win = Number(m?.winCnt || 0);
                        const lose = Number(m?.loseCnt || 0);
                        const build = Number(m?.buildingCnt || 0);
                        
                        return `
                        <div style="display:flex; align-items:center; justify-content:space-between; padding:8px; margin:4px 0; background: var(--item-bg); border:1px solid var(--item-border); border-radius:6px;">
                            <div style="display:flex; gap:10px; align-items:center;">
                                <span style="color:var(--text-secondary); font-size:12px;">${idx+1}.</span>
                                <span style="color:var(--text-primary); font-weight:500;">${name}</span>
                            </div>
                            <div style="display:flex; gap:15px; color:var(--text-secondary); font-size:12px;">
                                <span>击杀 <span style="color:var(--success); font-weight:500;">${win}</span></span>
                                <span>死亡 <span style="color:var(--error); font-weight:500;">${lose}</span></span>
                                <span>攻城 <span style="color:var(--highlight); font-weight:500;">${build}</span></span>
                            </div>
                        </div>`;
                    }).join('');
                    
                    const headerInfo = `
                    <div style="margin-bottom:8px; padding:8px; background: rgba(0,0,0,0.02); border-radius:6px; color:var(--text-secondary); font-size:12px;">
                        查询日期：${this.currentDate}｜参战人数：${list.length}
                    </div>`;
                    
                    resultsEl.innerHTML = headerInfo + rows;
                    actionsEl.style.display = 'grid'; // 显示导出和汇总按钮
                }
                
                statusEl.textContent = '📊 就绪';
                SharedUtils.showtip('盐场战报加载完成', 'success');
                
            } catch (e) {
                resultsEl.innerHTML = `<p style="text-align: center; color: var(--error); font-size: 12px;">查询失败：${e.message}</p>`;
                statusEl.textContent = '❌ 查询出错';
                console.error('查询盐场战报失败:', e);
            }
        },
        
        exportWarRecords() {
            if (!this.currentData || !this.currentDate) {
                SharedUtils.showtip('请先查询战报数据', 'error');
                return;
            }
            
            try {
                // 生成CSV内容
                let csvContent = '序号,玩家名称,击杀数,死亡数,攻城数\n';
                
                this.currentData
                    .sort((a, b) => (Number(b?.winCnt || 0) - Number(a?.winCnt || 0)))
                    .forEach((m, idx) => {
                        const name = m?.name || m?.roleName || m?.nickname || '-';
                        const win = Number(m?.winCnt || 0);
                        const lose = Number(m?.loseCnt || 0);
                        const build = Number(m?.buildingCnt || 0);
                        csvContent += `${idx+1},"${name}",${win},${lose},${build}\n`;
                    });
                
                // 创建下载链接
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);
                
                link.setAttribute('href', url);
                link.setAttribute('download', `盐场战报_${this.currentDate.replace(/-/g,'')}.csv`);
                link.style.visibility = 'hidden';
                
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                SharedUtils.showtip('战报导出成功', 'success');
                
            } catch (e) {
                SharedUtils.showtip(`导出失败: ${e.message}`, 'error');
                console.error('导出盐场战报失败:', e);
            }
        },
        
        showSummary() {
            if (!this.currentData) {
                SharedUtils.showtip('请先查询战报数据', 'error');
                return;
            }
            
            try {
                // 计算汇总数据
                let totalWin = 0;
                let totalLose = 0;
                let totalBuild = 0;
                let activeMembers = 0;
                
                this.currentData.forEach(m => {
                    const win = Number(m?.winCnt || 0);
                    const lose = Number(m?.loseCnt || 0);
                    const build = Number(m?.buildingCnt || 0);
                    
                    totalWin += win;
                    totalLose += lose;
                    totalBuild += build;
                    
                    // 统计活跃成员（有参与战斗的）
                    if (win > 0 || lose > 0 || build > 0) {
                        activeMembers++;
                    }
                });
                
                // 显示汇总信息
                const resultsEl = document.getElementById('salt-field-results');
                if (resultsEl) {
                    const summaryHTML = `
                    <div style="padding:15px; background: rgba(0,0,0,0.02); border-radius:8px; margin-bottom:10px;">
                        <h4 style="margin:0 0 10px 0; color:var(--highlight); font-size:14px;">盐场战报汇总</h4>
                        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;">
                            <div style="padding:8px; background:var(--item-bg); border:1px solid var(--item-border); border-radius:6px;">
                                <div style="color:var(--text-secondary); font-size:12px;">参战总人数</div>
                                <div style="color:var(--text-primary); font-size:16px; font-weight:600;">${this.currentData.length}</div>
                            </div>
                            <div style="padding:8px; background:var(--item-bg); border:1px solid var(--item-border); border-radius:6px;">
                                <div style="color:var(--text-secondary); font-size:12px;">活跃成员数</div>
                                <div style="color:var(--success); font-size:16px; font-weight:600;">${activeMembers}</div>
                            </div>
                            <div style="padding:8px; background:var(--item-bg); border:1px solid var(--item-border); border-radius:6px;">
                                <div style="color:var(--text-secondary); font-size:12px;">总击杀数</div>
                                <div style="color:var(--success); font-size:16px; font-weight:600;">${totalWin}</div>
                            </div>
                            <div style="padding:8px; background:var(--item-bg); border:1px solid var(--item-border); border-radius:6px;">
                                <div style="color:var(--text-secondary); font-size:12px;">总死亡数</div>
                                <div style="color:var(--error); font-size:16px; font-weight:600;">${totalLose}</div>
                            </div>
                            <div style="padding:8px; background:var(--item-bg); border:1px solid var(--item-border); border-radius:6px;">
                                <div style="color:var(--text-secondary); font-size:12px;">总攻城数</div>
                                <div style="color:var(--highlight); font-size:16px; font-weight:600;">${totalBuild}</div>
                            </div>
                            <div style="padding:8px; background:var(--item-bg); border:1px solid var(--item-border); border-radius:6px;">
                                <div style="color:var(--text-secondary); font-size:12px;">击杀/死亡比</div>
                                <div style="color:var(--text-primary); font-size:16px; font-weight:600;">
                                    ${totalLose > 0 ? (totalWin / totalLose).toFixed(2) : '∞'}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style="text-align:center;">
                        <button class="task-btn" onclick="document.getElementById('salt-field-query').click();">
                            查看详细数据
                        </button>
                    </div>`;
                    
                    resultsEl.innerHTML = summaryHTML;
                }
                
            } catch (e) {
                SharedUtils.showtip(`生成汇总失败: ${e.message}`, 'error');
                console.error('生成盐场战报汇总失败:', e);
            }
        }
    };

    // 以下是竞技场胜率测试模块
    const PvPWinrateModule = {
        isRunning: false,
        isStopping: false,
        dom: {},
        delayBetweenFights: 1, // 战斗间隔（毫秒）
        
        init() {
            this.dom.startButton = document.querySelector('#start-winrate-btn');
            this.dom.fightCountInput = document.querySelector('#winrate-fight-count');
            this.dom.statusEl = document.querySelector('#winrate-status');
            this.dom.resultsEl = document.querySelector('#winrate-results');
            
            if (this.dom.startButton) {
                this.dom.startButton.addEventListener('click', this.handleMainButtonClick.bind(this));
            }
        },
        
        updateStatus(text) {
            if (this.dom.statusEl) {
                this.dom.statusEl.textContent = text;
            }
        },
        
        clearResults() {
            if (this.dom.resultsEl) {
                this.dom.resultsEl.innerHTML = '';
            }
        },
        
        displayOpponentResult(opponent, results) {
            if (!this.dom.resultsEl) return;
            
            // 查找已存在的对手元素
            let opponentDiv = this.dom.resultsEl.querySelector(`[data-opponent-id="${opponent.id}"]`);
            
            const total = results.wins + results.losses + results.draws;
            const winRate = total > 0 ? ((results.wins / total) * 100).toFixed(1) : 0;
            
            if (opponentDiv) {
                // 更新已存在的元素
                opponentDiv.innerHTML = `
                    <div><strong>${opponent.name}</strong> (ID: ${opponent.id})</div>
                    <div>战绩: <span class="winrate-win">${results.wins}胜</span> / <span class="winrate-loss">${results.losses}负</span> / ${results.draws}平 | 胜率: <strong>${winRate}%</strong></div>
                `;
            } else {
                // 如果找不到，创建新元素（备用方案）
                opponentDiv = document.createElement('div');
                opponentDiv.className = 'winrate-result-item';
                opponentDiv.dataset.opponentId = opponent.id;
                opponentDiv.innerHTML = `
                    <div><strong>${opponent.name}</strong> (ID: ${opponent.id})</div>
                    <div>战绩: <span class="winrate-win">${results.wins}胜</span> / <span class="winrate-loss">${results.losses}负</span> / ${results.draws}平 | 胜率: <strong>${winRate}%</strong></div>
                `;
                this.dom.resultsEl.appendChild(opponentDiv);
            }
        },
        
        stop(isAutoStop = false) {
            if (!isAutoStop) {
                this.isStopping = true;
                this.updateStatus('正在请求停止...');
            }
            
            this.isRunning = false;
            this.isStopping = false;
            
            if (this.dom.startButton) {
                this.dom.startButton.textContent = '获取对手并开始测试';
                this.dom.startButton.classList.remove('stop');
            }
            
            if (this.dom.fightCountInput) {
                this.dom.fightCountInput.disabled = false;
            }
            
            if (isAutoStop) {
                this.updateStatus('✅ 所有测试完成！');
            } else {
                this.updateStatus('✅ 已停止');
            }
        },
        
        async start() {
            if (this.isRunning) return;
            
            const totalFightsPerOpponent = parseInt(this.dom.fightCountInput?.value || 30, 10);
            if (isNaN(totalFightsPerOpponent) || totalFightsPerOpponent <= 0) {
                this.updateStatus('❌ 请输入有效的战斗次数');
                SharedUtils.showtip('请输入有效的战斗次数', 'error');
                return;
            }
            
            this.isRunning = true;
            this.isStopping = false;
            
            if (this.dom.startButton) {
                this.dom.startButton.textContent = '停止测试';
                this.dom.startButton.classList.add('stop');
            }
            
            if (this.dom.fightCountInput) {
                this.dom.fightCountInput.disabled = true;
            }
            
            this.clearResults();
            
            // 先进入竞技场，确保即使没有先进入页面也能正常战斗
            try {
                this.updateStatus('⚔️ 正在进入竞技场...');
                await SharedUtils.sendCommand('arena_startarea', {});
                await SharedUtils.delay(1);
            } catch(e) {
                this.updateStatus(`❌ 进入竞技场失败: ${e.message}`);
                this.stop();
                return;
            }
            
            // 获取对手列表
            this.updateStatus('📋 正在获取竞技场对手列表...');
            let opponents = [];
            try {
                const response = await SharedUtils.sendCommand('arena_getareatarget', { refresh: false });
                const roleList = response?._rawData?.roleList;
                
                if (!roleList || roleList.length === 0) {
                    throw new Error('未能获取到对手列表');
                }
                
                opponents = roleList.map(role => ({ 
                    id: role.roleId, 
                    name: role.info?.name || `对手${role.roleId}` 
                }));
                
                // 先显示所有对手的占位符
                this.clearResults();
                opponents.forEach(opponent => {
                    const opponentDiv = document.createElement('div');
                    opponentDiv.className = 'winrate-result-item';
                    opponentDiv.dataset.opponentId = opponent.id; // 添加ID标识以便后续更新
                    opponentDiv.innerHTML = `
                        <div><strong>${opponent.name}</strong> (ID: ${opponent.id})</div>
                        <div class="winrate-opponent-placeholder">正在准备测试...</div>
                    `;
                    this.dom.resultsEl.appendChild(opponentDiv);
                });
                
                this.updateStatus(`🎯 获取到 ${opponents.length} 位对手，开始极速测试...`);
            } catch (error) {
                this.updateStatus(`❌ 获取对手失败: ${error.message}`);
                SharedUtils.showtip(`获取对手失败: ${error.message}`, 'error');
                this.stop();
                return;
            }
            
            // 循环挑战每个对手
            let opponentIndex = 0;
            for (const opponent of opponents) {
                opponentIndex++;
                
                if (this.isStopping) {
                    this.updateStatus('🛑 测试已手动停止');
                    break;
                }
                
                this.updateStatus(`⚔️ 测试对手 ${opponent.name} (${opponentIndex}/${opponents.length})`);
                const singleResults = { wins: 0, losses: 0, draws: 0 };
                
                for (let i = 1; i <= totalFightsPerOpponent; i++) {
                    if (this.isStopping) break;
                    
                    try {
                        const fightResponse = await SharedUtils.sendCommand('fight_startpvp', { 
                            targetId: opponent.id 
                        });
                        
                        const resultData = fightResponse?._rawData?.battleData?.result;
                        const sponsorHp = resultData?.sponsor?.ext?.curHP;
                        const acceptorHp = resultData?.accept?.ext?.curHP;
                        
                        if (resultData && typeof sponsorHp !== 'undefined' && typeof acceptorHp !== 'undefined') {
                            if (sponsorHp > 0 && acceptorHp === 0) {
                                singleResults.wins++;
                            } else if (sponsorHp === 0) {
                                singleResults.losses++;
                            } else {
                                singleResults.draws++;
                            }
                        } else {
                            singleResults.draws++;
                        }
                    } catch (error) {
                        singleResults.draws++;
                        console.error(`挑战 ${opponent.name} 时出错:`, error.message);
                    }
                    
                    if (i % 10 === 0) { // 每10次战斗让出一次CPU时间
                        await SharedUtils.delay(this.delayBetweenFights / 1000);
                    }
                }
                
                // 单个对手测试完成后，显示其最终结果
                this.displayOpponentResult(opponent, singleResults);
            }
            
            this.stop(true); // 自动结束
        },
        
        handleMainButtonClick() {
            if (this.isRunning) {
                this.stop();
            } else {
                this.start();
            }
        }
    };
    
    // ===================== 面板交互、模块定义、任务执行等所有JS逻辑... =====================
    // 此处包含了所有模块的JS逻辑
    // ===================== 面板基础交互 =====================
    const panelContent = panel.querySelector('.panel-content');
    const opacitySlider = panel.querySelector('#opacity-slider');
    const updateOpacity = (value) => {
        const opacity = value / 100;
        panel.style.background = `transparent`; // 背景由伪元素处理
        panel.querySelector('.opacity-value').textContent = `${value}%`;
        // 更新面板背景（外圈）
        panel.style.setProperty('--panel-bg', `rgba(247, 250, 252, ${0.98 * opacity})`);
        // 更新内部内容区域背景（内圈）
        panel.style.setProperty('--item-bg', `rgba(255, 255, 255, ${opacity})`);
        // 更新头部背景透明度
        const panelHeader = panel.querySelector('.panel-header');
        if (panelHeader) {
            panelHeader.style.background = `rgba(0, 0, 0, ${0.02 * opacity})`;
        }
    };
    opacitySlider.addEventListener('input', (e) => updateOpacity(e.target.value));
    updateOpacity(opacitySlider.value);
    
    panel.querySelector('.panel-header').addEventListener('click', (e) => {
        if (e.target.closest('.opacity-control')) return;
        panel.classList.toggle('collapse');
        panel.classList.toggle('expanded');
    });
    panelContent.addEventListener('click', (e) => {
        const mainTabBtn = e.target.closest('.tab-btn'); const subTabBtn = e.target.closest('.sub-tab-btn');
        if (mainTabBtn && !mainTabBtn.classList.contains('active')) {
            panelContent.querySelector('.tab-btn.active').classList.remove('active'); mainTabBtn.classList.add('active');
            panelContent.querySelector('.tab-pane.active').classList.remove('active'); panelContent.querySelector(`#${mainTabBtn.dataset.tab}`).classList.add('active');
        }
        if (subTabBtn && !subTabBtn.classList.contains('active')) {
            const parentPane = subTabBtn.closest('.tab-pane');
            parentPane.querySelector('.sub-tab-btn.active').classList.remove('active'); subTabBtn.classList.add('active');
            parentPane.querySelector('.sub-pane.active').classList.remove('active'); parentPane.querySelector(`#${subTabBtn.dataset.subTab}`).classList.add('active');
        }
    });

    // ===================== 俱乐部Boss数量选择器逻辑 =====================
    const clubBossCount = document.getElementById('club-boss-count');
    panel.querySelector('#club-module').addEventListener('click', (e) => {
        const action = e.target.dataset.action;
        if (!action) return;
        let count = parseInt(clubBossCount.textContent);
        if (action === 'increment' && count < 4) count++;
        if (action === 'decrement' && count > 0) count--;
        clubBossCount.textContent = count;
    });
    
    // 模块按钮点击事件处理
    panelContent.addEventListener('click', (e) => {
        const moduleBtn = e.target.closest('[data-module]');
        if (moduleBtn) {
            const moduleName = moduleBtn.dataset.module;
            panelContent.querySelectorAll('.module-content').forEach(content => {
                content.classList.remove('active');
            });
            const targetModule = panelContent.querySelector(`#${moduleName}`);
            if (targetModule) {
                targetModule.classList.add('active');
            }
        }
    });

    // ===================== 动态生成每日任务列表 =====================
    const dailyTasksConfig = [
        { id: 'daily-hangup-combined', label: '收菜5次、加钟', task: 'daily-task-hangup-combined', checked: true },
        { id: 'daily-bottle-renew', label: '续罐子', task: 'daily-task-bottle-renew', checked: true },
        { id: 'daily-bottle-claim', label: '收盐罐', task: 'daily-task-bottle-claim', checked: false },
        { id: 'daily-quick-tasks', label: '邮件、签到、赠金币、福利', task: 'daily-task-combined-quick', checked: true },
        { id: 'daily-boss', label: '每日咸王考验', task: 'daily-task-boss', checked: true },
        { id: 'daily-gold', label: '点金三次', task: 'daily-task-gold', checked: true },
        { id: 'daily-quiz', label: '自动答题', task: 'daily-task-quiz', checked: true },
        { id: 'daily-genie-tickets', label: '领取扫荡券', task: 'daily-task-genie-tickets', checked: true },
        { id: 'daily-genie-sweep', label: '灯神扫荡', task: 'daily-task-genie-sweep', checked: true },
        { id: 'daily-box', label: '开启10木箱', task: 'daily-task-box', checked: false },
        { id: 'daily-recruit', label: '执行2次招募', task: 'daily-task-recruit', checked: false },
        { id: 'daily-arena', label: '进行3次竞技场战斗', task: 'daily-task-arena', checked: false },
        { id: 'daily-buy-bronze-box', label: '购买青铜宝箱', task: 'daily-task-buy-bronze-box', checked: false },
    ];
    const dailyTaskList = panel.querySelector('.daily-task-list');
    dailyTasksConfig.forEach(task => {
        const item = document.createElement('div');
        item.className = 'daily-task-item';
        item.innerHTML = `
            <div class="daily-task-info">
                <input type="checkbox" id="${task.id}" data-task-name="${task.task}" ${task.checked ? 'checked' : ''}>
                <label for="${task.id}">${task.label}</label>
            </div>
            <button class="task-btn" data-task="${task.task}">独立执行</button>
        `;
        dailyTaskList.appendChild(item);
    });
    
// =================================================================================
// ===================== 赛车模块 (v3.0 Definitive Edition) ========================
// =================================================================================
const CarModule = {
    state: {
        fullCarData: [],
        timeInterval: null,
        sendCount: 0,
        isBatchRefreshing: false,
        // 将'品质'也视为一种可用的条件
        availableConditions: ['品质', '金砖', '招募令', '彩玉', '白玉', '万能碎片', '刷新券']
    },
    state: {
        fullCarData: [],
        sendCount: 0,
        timeInterval: null,
        legionMembersMap: {},
        helperSelectionByCarId: {}
    },
    dom: {
        statusEl: null,
        dataTable: null,
        dataBody: null
    },
    // init, handleTask, isCarEventActive... getCarStatus 均无变化
    init() {
        const carModuleEl = document.getElementById('car-module');
        this.dom = {
            statusEl: carModuleEl.querySelector('.status'),
            dataTable: carModuleEl.querySelector('.car-data-table'),
            dataBody: carModuleEl.querySelector('tbody')
        };
        carModuleEl.addEventListener('click', (e) => {
            const button = e.target.closest('.task-btn, .car-action-btn, .car-batch-btn');
            if (!button) return;
            const { task, action, id } = button.dataset;

            if (task === 'car-query') this.handleTask(button);
            else if (action === 'toggleRefreshFilter') { // 修正BUG后的位置
                const panel = document.querySelector('.refresh-filter-panel');
                if (panel) panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
            }
            else if (action === 'sendAll') this.sendAllCars();
            else if (action === 'claimAll') this.claimAllCars();
            else if (action === 'send') this.sendCar(id);
            else if (action === 'refresh') this.refreshCar(id);
            else if (action === 'claim' && !button.classList.contains('is-disabled')) this.claimCar(id);
            else if (action === 'claim') SharedUtils.showtip('赛车尚未到站，无法收取', 'error');
            else if (action === 'startBatchRefresh' && !button.classList.contains('is-disabled')) this.startBatchRefresh();
            else if (action === 'setHelper') {
                const car = this.state.fullCarData.find(c => String(c.carId) === String(id));
                if (car) this.openHelperDialog(car);
            }
            else if (action === 'openMembers') this.openMembersDialog();
        });
        window.addEventListener('beforeunload', () => this.stopTimeRefresh());
    },
    async handleTask(button) {
        const originalText = button.textContent;
        button.disabled = true;
        button.textContent = '查询中...';
        await this.queryClubCars();
        button.disabled = false;
        button.textContent = originalText;
    },
    isCarEventActive: () => {
        const d = new Date();
        return d.getDay() >= 1 && d.getDay() <= 3 && d.getHours() >= 6 && d.getHours() < 20;
    },
    parseRewards(rewards) {
        if (!rewards?.length) return [];
        const map = { '2_0': '金砖', '0_0': '金砖', '3_1001': '招募令', '3_1023': '彩玉', '3_1022': '白玉', '3_3201': '万能碎片', '3_35002': '刷新券' };
        const merged = {};
        rewards.forEach(r => { const name = map[`${r.type}_${r.itemId}`]; if (name) merged[name] = (merged[name] || 0) + r.value; });
        return Object.entries(merged).map(([name, value]) => `${name}:${value}`);
    },
    getCarQualityText: (q) => ({ 1:'普通', 2:'稀有', 3:'史诗', 4:'传说', 5:'神话', 6:'传奇' }[q] || '未知'),
    getCarQualityStyle: (q) => ({ 1:'color:var(--text-secondary)', 2:'color:#3182ce', 3:'color:#9f7aea', 4:'color:#dd6b20', 5:'color:#e53e3e', 6:'color:#d69e2e' }[q] || '') + ';font-weight:bold;',
    getCarStatus(car) {
        if (!car.sendAt) return { status: '待发车', statusClass: 'status-pending' };
        const durationMs = ({ 1: 2.5, 2: 2.5, 3: 3, 4: 3, 5: 4, 6: 4 }[car.quality] || 0) * 3600000;
        if (!durationMs) return { status: '未知状态', statusClass: 'status-pending' };
        const rem = (car.sendAt * 1000 + durationMs) - Date.now();
        if (rem <= 0) return { status: '已完成', statusClass: 'status-completed' };
        const p = (n) => n.toString().padStart(2, '0');
        return { status: `剩余 ${p(Math.floor(rem/36e5))}:${p(Math.floor(rem%36e5/6e4))}:${p(Math.floor(rem%6e4/1e3))}`, statusClass: 'status-running' };
    },
    startTimeRefresh() {
        this.stopTimeRefresh();
        this.state.timeInterval = setInterval(() => this.renderCarData(), 1000);
    },
    stopTimeRefresh() {
        if (this.state.timeInterval) clearInterval(this.state.timeInterval);
    },

    // ======================== UI渲染核心 (v3.0) ===========================
    renderCarData() {
        const hasData = this.state.fullCarData.length > 0;
        this.dom.dataTable.style.display = hasData ? 'table' : 'none';
        if (!hasData) { this.stopTimeRefresh(); return; }
        this.dom.dataBody.innerHTML = '';
        const sortedCars = [...this.state.fullCarData].sort((a, b) => a.slot - b.slot);
        const redRewardThresholds = { '金砖': 2000, '万能碎片': 10, '招募令': 10, '白玉': 2000, '彩玉': 2 };
        const shouldHighlightReward = (reward) => { const [item, count] = reward.split(':'); return count && parseInt(count) >= (redRewardThresholds[item] || Infinity); };

        sortedCars.forEach(car => {
            const statusInfo = this.getCarStatus(car);
            let statusCell = `<div class="car-status ${statusInfo.statusClass}">${statusInfo.status}</div>`;
            if (!car.sendAt) { const needed = 5 - car.refreshCount; statusCell += `<div class="pity-counter ${needed <= 1 ? 'mythic-guaranteed' : ''}">${needed <= 1 ? '本次刷新必出神话' : `再刷${needed}次出神话`}</div>`; }
            const isDisabled = !this.isCarEventActive() || this.state.sendCount >= 4;
            const isCompleted = statusInfo.statusClass === 'status-completed';
            
            // 基础操作按钮
            let actions = '';
            if (!car.sendAt) {
                actions = `<button class="car-action-btn" data-action="refresh" data-id="${car.carId}">刷新</button>`;
                // 对于品质≥5的车辆，添加护卫选择按钮
                if (Number(car.quality || 0) >= 5) {
                    const helperId = (this.state.helperSelectionByCarId || {})[String(car.carId)];
                    const helperName = helperId ? this.getMemberName(helperId) : '';
                    actions += `<button class="car-action-btn helper" data-action="setHelper" data-id="${car.carId}">${helperName ? `护卫(${helperName})` : '选择护卫'}</button>`;
                }
                actions += `<button class="car-action-btn send ${isDisabled ? 'is-disabled' : ''}" data-action="send" data-id="${car.carId}">发车</button>`;
            } else {
                actions = `<button class="car-action-btn claim ${isCompleted ? '' : 'is-disabled'}" data-action="claim" data-id="${car.carId}">收车</button>`;
            }
            
            const row = this.dom.dataBody.insertRow();
            const rewardsHtml = car.rewards.map(r => `<span style="${shouldHighlightReward(r) ? 'color:#e53e3e;' : ''}">${r}</span>`).join('<br>') || '暂无';
            row.innerHTML = `<td>${car.slot + 1}</td><td style="${this.getCarQualityStyle(car.quality)}">${this.getCarQualityText(car.quality)}</td><td class="car-rewards" title="${car.rewards.join('，')}">${rewardsHtml}</td><td>${statusCell}</td><td>${actions}</td>`;
        });

        this.renderBatchActionsAndFilterPanel();
        this.startTimeRefresh();
    },renderBatchActionsAndFilterPanel() {
        let parentContainer = this.dom.dataTable.parentElement;
        let actionsContainer = parentContainer.querySelector('.car-batch-actions');
        if (!actionsContainer) {
            actionsContainer = document.createElement('div');
            actionsContainer.className = 'car-batch-actions';
            actionsContainer.style.cssText = 'margin-top: 10px; display: flex; gap: 10px;';
            parentContainer.appendChild(actionsContainer);
        }
        const canSendMore = this.isCarEventActive() && this.state.sendCount < 4 && this.state.fullCarData.some(car => !car.sendAt);
        const hasCompletedCars = this.state.fullCarData.some(car => this.getCarStatus(car).statusClass === 'status-completed');
        actionsContainer.innerHTML = `
            <button class="task-btn ${!canSendMore ? 'is-disabled' : ''}" data-action="sendAll">一键发车</button>
            <button class="task-btn ${!hasCompletedCars ? 'is-disabled' : ''}" data-action="claimAll">一键收车</button>
            <button class="task-btn" data-action="openMembers">查看成员</button>
            <button class="task-btn" data-action="toggleRefreshFilter">刷新条件</button>
        `;

        let refreshFilterPanel = parentContainer.querySelector('.refresh-filter-panel');
        if (!refreshFilterPanel) {
            refreshFilterPanel = document.createElement('div');
            refreshFilterPanel.className = 'refresh-filter-panel';
            refreshFilterPanel.style.cssText = 'display: none; margin-top: 10px; padding: 10px; border: 1px solid var(--item-border); border-radius: 7px; background: var(--item-bg);';
            parentContainer.appendChild(refreshFilterPanel);

            this.buildFilterPanelUI(refreshFilterPanel);
            this.setupFilterPanelEvents(refreshFilterPanel);
            this.loadUserSettings();
        }
        this.updateRefreshButtonState();
    },

    buildFilterPanelUI(panel) {
        panel.innerHTML = `
            <style>
                .filter-group { border: 1px solid var(--item-border); border-radius: 5px; padding: 8px; margin-bottom: 10px; }
                .group-title { font-size: 13px; font-weight: bold; color: var(--text-primary); display: block; margin-bottom: 8px; }
                .filter-row, .placeholder-row { display: flex; align-items: center; gap: 8px; margin-bottom: 5px; }
                .filter-row-label { font-size: 12px; color: var(--text-secondary); min-width: 60px; text-align: right; }
                .filter-row-value, .placeholder-select { width: 90px; padding: 3px; font-size: 12px; box-sizing: border-box; }
                .count-selector { display: flex; align-items: center; gap: 0; }
                .count-display { padding: 0 10px; font-size: 12px; min-width: 40px; text-align: center; }
                .add-condition-btn { font-size: 12px; padding: 2px 8px; margin-top: 5px; }
                .remove-condition-btn { font-size: 12px; padding: 0; height: 22px; width: 22px; cursor: pointer; border-radius: 50%; }
            </style>

            <div class="filter-group" id="and-conditions-group">
                <strong class="group-title">必须同时满足 (AND)</strong>
                <div class="group-content"></div>
                <button class="task-btn add-condition-btn" data-group="and">[+] 添加必须条件</button>
            </div>

            <div class="filter-group" id="or-conditions-group">
                <strong class="group-title">并满足任一条件 (OR)</strong>
                <div class="group-content"></div>
                <button class="task-btn add-condition-btn" data-group="or">[+] 添加任一条件</button>
            </div>

            <div style="display: flex; align-items: center; gap: 10px; margin-top: 15px;">
                <span style="font-size: 12px; font-weight: bold; min-width: 80px;">单车最大刷新:</span>
                <div class="count-selector">
                    <button class="task-btn" data-action="decrement-refresh-count" style="width: 28px; height: 28px; padding: 0;">-</button>
                    <span id="max-refresh-count" class="count-display">5</span>
                    <button class="task-btn" data-action="increment-refresh-count" style="width: 28px; height: 28px; padding: 0;">+</button>
                </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px;">
                <button class="task-btn is-disabled" id="start-batch-refresh" data-action="startBatchRefresh">一键刷新</button>
                <button class="task-btn" id="send-all-cars-panel" data-action="sendAll">一键发车</button>
            </div>
        `;
    },

    setupFilterPanelEvents(panel) {
        const debounce = (func, delay) => { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => func.apply(this, args), delay); }; };
        const debouncedSave = debounce(() => this.saveUserSettings(), 500);

        panel.addEventListener('click', (e) => {
            const target = e.target;
            const action = target.dataset.action;
            if (action === 'increment-refresh-count' || action === 'decrement-refresh-count') {
                const countEl = document.getElementById('max-refresh-count');
                let count = parseInt(countEl.textContent);
                if (action === 'increment-refresh-count' && count < 100) count++;
                if (action === 'decrement-refresh-count' && count > 1) count--;
                countEl.textContent = count;
                this.saveUserSettings();
            } else if (target.classList.contains('add-condition-btn')) {
                this.addConditionPlaceholder(target.dataset.group);
            } else if (target.classList.contains('remove-condition-btn')) {
                target.closest('.filter-row, .placeholder-row').remove();
                this.saveUserSettings(); this.updateRefreshButtonState();
            }
        });

        panel.addEventListener('change', (e) => {
            const target = e.target;
            if (target.classList.contains('placeholder-select')) {
                this.transformPlaceholder(target);
            } else {
                this.saveUserSettings(); this.updateRefreshButtonState();
            }
        });
        panel.addEventListener('input', (e) => { if(e.target.type === 'number') debouncedSave(); });
    },

    addConditionPlaceholder(group) {
        const groupContent = document.querySelector(`#${group}-conditions-group .group-content`);
        const existingConditions = new Set([...document.querySelectorAll('.filter-row')].map(row => row.dataset.type));
        const available = this.state.availableConditions.filter(c => !existingConditions.has(c));

        if (available.length === 0) {
            SharedUtils.showtip('所有条件都已添加', 'info'); return;
        }

        const newRow = document.createElement('div');
        newRow.className = 'placeholder-row';
        const options = available.map(c => `<option value="${c}">${c}</option>`).join('');
        newRow.innerHTML = `
            <input type="checkbox" checked disabled>
            <select class="placeholder-select"><option value="">--选择条件--</option>${options}</select>
            <button class="task-btn remove-condition-btn">-</button>
        `;
        groupContent.appendChild(newRow);
    },

    transformPlaceholder(selectElement) {
        const placeholderRow = selectElement.closest('.placeholder-row');
        const conditionType = selectElement.value;
        if (!conditionType) return;

        const newRow = document.createElement('div');
        newRow.className = 'filter-row';
        newRow.dataset.type = conditionType;

        let controlHtml = '';
        if(conditionType === '品质') {
           controlHtml = `<select class="filter-row-value">
                           <option value="6">传奇</option>
                           <option value="5" selected>神话</option>
                           <option value="4">传说</option>
                           <option value="3">史诗</option>
                           <option value="2">稀有</option>
                           <option value="1">普通</option>
                       </select>`;
        } else {
            const defaultValue = { '金砖': 2000, '招募令': 10, '彩玉': 5, '白玉': 2000, '万能碎片': 10, '刷新券': 4 }[conditionType] || 1;
            controlHtml = `<input type="number" class="filter-row-value" value="${defaultValue}" min="1">`;
        }

        newRow.innerHTML = `
            <input type="checkbox" class="condition-enabled" checked>
            <label class="filter-row-label">${conditionType} ≥</label>
            ${controlHtml}
            <button class="task-btn remove-condition-btn">-</button>
        `;

        placeholderRow.replaceWith(newRow);
        this.saveUserSettings();
        this.updateRefreshButtonState();
    },

    saveUserSettings() {
        const settings = { and: [], or: [], maxRefresh: document.getElementById('max-refresh-count').textContent };
        document.querySelectorAll('#and-conditions-group .filter-row').forEach(row => {
            settings.and.push({
                type: row.dataset.type,
                enabled: row.querySelector('.condition-enabled').checked,
                value: row.querySelector('.filter-row-value').value
            });
        });
        document.querySelectorAll('#or-conditions-group .filter-row').forEach(row => {
            settings.or.push({
                type: row.dataset.type,
                enabled: row.querySelector('.condition-enabled').checked,
                value: row.querySelector('.filter-row-value').value
            });
        });
        localStorage.setItem('carModuleSettings_v3', JSON.stringify(settings));
    },

    loadUserSettings() {
        const settingsJSON = localStorage.getItem('carModuleSettings_v3');
        if (!settingsJSON) return;
        const settings = JSON.parse(settingsJSON);

        const createRow = (condition) => {
            const newRow = document.createElement('div');
            newRow.className = 'filter-row';
            newRow.dataset.type = condition.type;
            let controlHtml = '';
            if (condition.type === '品质') {
                controlHtml = `<select class="filter-row-value"><option value="6">传奇</option><option value="5">神话</option><option value="4">传说</option><option value="3">史诗</option><option value="2">稀有</option></select>`;
            } else {
                controlHtml = `<input type="number" class="filter-row-value" min="1">`;
            }
            newRow.innerHTML = `
                <input type="checkbox" class="condition-enabled" ${condition.enabled ? 'checked' : ''}>
                <label class="filter-row-label">${condition.type} ≥</label>
                ${controlHtml}
                <button class="task-btn remove-condition-btn">-</button>
            `;
            newRow.querySelector('.filter-row-value').value = condition.value;
            return newRow;
        };

        const andGroup = document.querySelector('#and-conditions-group .group-content');
        andGroup.innerHTML = '';
        settings.and.forEach(cond => andGroup.appendChild(createRow(cond)));

        const orGroup = document.querySelector('#or-conditions-group .group-content');
        orGroup.innerHTML = '';
        settings.or.forEach(cond => orGroup.appendChild(createRow(cond)));

        document.getElementById('max-refresh-count').textContent = settings.maxRefresh;
        this.updateRefreshButtonState();
    },

    updateRefreshButtonState() {
        const panel = document.querySelector('.refresh-filter-panel');
        if(!panel) return;

        // 更新一键刷新按钮状态
        const startBtn = panel.querySelector('#start-batch-refresh');
        const hasAnyCondition = panel.querySelector('.condition-enabled:checked');
        if (hasAnyCondition) {
            startBtn.classList.remove('is-disabled');
        } else {
            startBtn.classList.add('is-disabled');
        }

        // 更新一键发车按钮状态
        const sendBtn = panel.querySelector('#send-all-cars-panel');
        const canSendMore = this.isCarEventActive() && this.state.sendCount < 4 && this.state.fullCarData.some(car => !car.sendAt);
        if (canSendMore) {
            sendBtn.classList.remove('is-disabled');
        } else {
            sendBtn.classList.add('is-disabled');
        }
    }
,
    // ====================== 一键刷新核心 (v3.0) ===========================
    async startBatchRefresh() {
        if (this.state.isBatchRefreshing) {
            SharedUtils.showtip('一键刷新任务已在进行中', 'warning');
            return;
        }

        const startBtn = document.getElementById('start-batch-refresh');
        const originalBtnText = startBtn ? startBtn.textContent : '启动...';

        try {
            this.state.isBatchRefreshing = true;
            if (startBtn) { startBtn.disabled = true; startBtn.textContent = '运行中...'; }

            const maxRefreshPerCar = parseInt(document.getElementById('max-refresh-count')?.textContent || 5);
            const { andConditions, orConditions } = this.collectConditionsFromUI();

            if (andConditions.length === 0 && orConditions.length === 0) {
                SharedUtils.showtip('请至少设置一个启用的刷新条件', 'error');
                return;
            }

            let carsToProcess = this.state.fullCarData
                .filter(car => !car.sendAt)
                .map(car => ({ car, refreshCount: 0, isSatisfied: this.checkCarFilterConditions(car, andConditions, orConditions) }));

            const initiallySatisfied = carsToProcess.filter(r => r.isSatisfied).length;
            if (initiallySatisfied > 0) {
                 SharedUtils.showtip(`已有 ${initiallySatisfied} 辆车满足条件，将跳过。`, 'info');
            }

            let recordsToRefresh = carsToProcess.filter(r => !r.isSatisfied);
            if(recordsToRefresh.length === 0){
                SharedUtils.showtip(`所有待发车辆都已满足条件，无需刷新！`, 'success');
                return;
            }

            SharedUtils.showtip(`任务开始，将为 ${recordsToRefresh.length} 辆车进行刷新...`, 'info');
            let totalRefreshCount = 0;

            for (const record of recordsToRefresh) {
                if (!this.state.isBatchRefreshing) {
                    SharedUtils.showtip('任务已手动停止。', 'warning');
                    break;
                }

                while(record.refreshCount < maxRefreshPerCar && !record.isSatisfied) {
                    this.dom.statusEl.textContent = `🔄 刷新中... 车位 ${record.car.slot + 1} (第 ${record.refreshCount + 1}/${maxRefreshPerCar} 次)`;

                    const refreshResult = await this.performCarAction('refresh', record.car.carId, '刷新');
                    if (!refreshResult) {
                        SharedUtils.showtip(`车位 ${record.car.slot + 1} 刷新失败，可能金砖不足，将跳过此车。`, 'warning');
                        break;
                    }

                    record.refreshCount++;
                    totalRefreshCount++;

                    await this.queryClubCars();
                    const refreshedCar = this.state.fullCarData.find(c => c.carId === record.car.carId);

                    if (refreshedCar) {
                        record.car = refreshedCar;
                        if (this.checkCarFilterConditions(refreshedCar, andConditions, orConditions)) {
                            record.isSatisfied = true;
                            SharedUtils.showtip(`🎉 车位 ${refreshedCar.slot + 1} 在刷新 ${record.refreshCount} 次后满足条件！`, 'success');
                        }
                    } else {
                        SharedUtils.showtip(`车位 ${record.car.slot + 1} 数据刷新后丢失，跳过此车。`, 'error');
                        break;
                    }
                    await new Promise(r => setTimeout(r, 400));
                }

                if(!record.isSatisfied && record.refreshCount >= maxRefreshPerCar){
                     SharedUtils.showtip(`车位 ${record.car.slot + 1} 已达刷新上限 (${maxRefreshPerCar}次)，仍未满足条件。`, 'info');
                }
            }

            const finalSatisfiedCount = carsToProcess.filter(r => r.isSatisfied).length;
            SharedUtils.showtip(`刷新任务结束。共 ${finalSatisfiedCount}/${carsToProcess.length} 辆车满足条件，总计刷新 ${totalRefreshCount} 次。`, 'success');
            this.dom.statusEl.textContent = `✅ 刷新完成: ${finalSatisfiedCount}/${carsToProcess.length} 辆满足`;

        } catch (error) {
            console.error('一键刷新过程中发生错误:', error);
            SharedUtils.showtip('刷新过程出错，详情请查看控制台。', 'error');
            this.dom.statusEl.textContent = `❌ 刷新出错`;
        } finally {
            this.state.isBatchRefreshing = false;
            if (startBtn) { startBtn.disabled = false; startBtn.textContent = originalBtnText; }
            setTimeout(() => this.queryClubCars(), 500);
        }
    },

    collectConditionsFromUI() {
        const andConditions = [], orConditions = [];
        const processGroup = (groupId, collection) => {
            document.querySelectorAll(`#${groupId} .filter-row`).forEach(row => {
                if (row.querySelector('.condition-enabled').checked) {
                    const type = row.dataset.type;
                    const value = row.querySelector('.filter-row-value').value;
                    if(type === '品质') {
                        collection.push({ type: 'quality', value: parseInt(value) });
                    } else {
                        collection.push({ type: 'reward', item: type, count: parseInt(value) || 1 });
                    }
                }
            });
        };
        processGroup('and-conditions-group', andConditions);
        processGroup('or-conditions-group', orConditions);
        return { andConditions, orConditions };
    },

    // ====================== 核心检查逻辑 (v3.0) ===========================
    checkCarFilterConditions(car, andConditions, orConditions) {
        if (andConditions.length === 0 && orConditions.length === 0) return false;

        const checkCondition = (condition) => {
            if (condition.type === 'quality') {
                return car.quality >= condition.value;
            } else if (condition.type === 'reward') {
                return this.checkSingleRewardCondition(car.rewards, condition);
            }
            return false;
        };

        const andResult = andConditions.every(checkCondition);
        if (!andResult) return false;

        if (orConditions.length === 0) return true;

        const orResult = orConditions.some(checkCondition);
        return orResult;
    },

    checkSingleRewardCondition(rewards, filter) {
        const { item, count } = filter;
        for (const reward of rewards) {
            const [rewardItem, rewardCountStr] = reward.split(':');
            if (rewardItem === item) {
                if (parseInt(rewardCountStr) >= count) return true;
            }
        }
        return false;
    },

    // ====================== 未修改的基础函数 ================================
    async queryClubCars() {
        this.dom.statusEl.textContent = '🔍 查询中...';
        try {
            const res = await SharedUtils.sendCommand('car_getrolecar');
            if (res?.code !== 0) throw new Error(res?.msg || `Code: ${res?.code}`);
            const getDeep = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);
            const roleCar = getDeep(res, '_rawData.body.roleCar') || getDeep(res, 'data.body.roleCar') || getDeep(res, '_rawData.roleCar') || getDeep(res, 'data.roleCar');
            const carDataMap = roleCar?.carDataMap || {};
            let sendCnt = roleCar?.sendCnt || 0;
            const isEventDayForReset = new Date().getDay() >= 1 && new Date().getDay() <= 3;
            if (isEventDayForReset && roleCar.sendCntResetTime) {
                const resetDate = new Date(roleCar.sendCntResetTime * 1000);
                const today = new Date();
                if (resetDate.getFullYear() !== today.getFullYear() || resetDate.getMonth() !== today.getMonth() || resetDate.getDate() !== today.getDate()) {
                    sendCnt = 0;
                }
            }
            this.state.sendCount = this.isCarEventActive() ? sendCnt : 0;
            this.state.fullCarData = Object.entries(carDataMap).map(([id, info]) => ({ id, ...info, carId: id, quality: info.color, rewards: this.parseRewards(info.rewards) }));
            this.renderCarData();
            const statusText = `今日已发车: ${this.state.sendCount}/4${!this.isCarEventActive() ? ' (非活动时间)' : ''}`;
            this.dom.statusEl.textContent = `✅ ${statusText}`;
        } catch (e) {
            SharedUtils.showtip(`查询失败: ${e.message}`, 'error');
            this.dom.statusEl.textContent = '❌ 查询出错';
        }
    },
// =========================================================
// ================ ⬇️ 用这段代码替换旧函数 ⬇️ =================
// =========================================================
    async sendCar(carId) {
        if (!this.isCarEventActive()) return SharedUtils.showtip('当前非活动时间 (周一至周三 6:00-20:00)', 'error');
        if (this.state.sendCount >= 4) return SharedUtils.showtip('今日发车次数已用完', 'error');
        // 如果操作成功，则重新查询数据
        if (await this.performCarAction('send', carId)) {
            setTimeout(() => this.queryClubCars(), 300);
        }
    },
    async refreshCar(carId) {
        // 如果操作成功，则重新查询数据
        if (await this.performCarAction('refresh', carId)) {
            setTimeout(() => this.queryClubCars(), 300);
        }
    },
    async claimCar(carId) {
        // 如果操作成功，则重新查询数据
        if (await this.performCarAction('claim', carId)) {
            setTimeout(() => this.queryClubCars(), 300);
        }
    },
    async sendAllCars() {
        if (!this.isCarEventActive()) return SharedUtils.showtip('当前非活动时间 (周一至周三 6:00-20:00)', 'error');
        if (this.state.sendCount >= 4) return SharedUtils.showtip('今日发车次数已用完', 'error');
        const availableCars = this.state.fullCarData.filter(car => !car.sendAt);
        if (availableCars.length === 0) return SharedUtils.showtip('没有可发车的赛车', 'info');
        const canSendCount = Math.min(availableCars.length, 4 - this.state.sendCount);
        if (canSendCount === 0) return SharedUtils.showtip('今日发车次数已用完', 'error');
        this.dom.statusEl.textContent = `🚀 批量发送中...`;
        let successCount = 0;
        for (let i = 0; i < canSendCount; i++) {
            if (await this.performCarAction('send', availableCars[i].carId, true)) { // 已为您修改好
                successCount++;
            }
            if (i < canSendCount - 1) await new Promise(r => setTimeout(r, 300));
        }
        SharedUtils.showtip(`成功发送 ${successCount} 辆赛车`, successCount > 0 ? 'success' : 'error');
        setTimeout(() => this.queryClubCars(), 500);
    },
    async claimAllCars() {
        const completedCars = this.state.fullCarData.filter(car => this.getCarStatus(car).statusClass === 'status-completed');
        if (completedCars.length === 0) return SharedUtils.showtip('没有可收取的赛车', 'info');
        this.dom.statusEl.textContent = `🚀 批量收取中...`;
        let successCount = 0;
        for (let i = 0; i < completedCars.length; i++) {
            if (await this.performCarAction('claim', completedCars[i].carId, true)) { // 已为您修改好
                successCount++;
            }
            if (i < completedCars.length - 1) await new Promise(r => setTimeout(r, 300));
        }
        SharedUtils.showtip(`成功收取 ${successCount} 辆赛车`, successCount > 0 ? 'success' : 'error');
        setTimeout(() => this.queryClubCars(), 500);
    },
    async performCarAction(action, carId, isBatch = false, helperId = 0) {
        if (!isBatch) {
            const textMap = { 'send': '发送', 'refresh': '刷新', 'claim': '收获' };
            this.dom.statusEl.textContent = `🚀 ${textMap[action] || action}中...`;
        }
        try {
            const res = await SharedUtils.sendCommand(`car_${action}`, action === 'send' ? { carId, helperId, text: "" } : { carId });
            if (res?.code !== 0) throw new Error(res?.msg || `Code: ${res?.code}`);
            if (!isBatch) {
                SharedUtils.showtip(`赛车操作成功`, 'success');
            }
            return true; // 操作成功，返回true
        } catch (e) {
            if (!isBatch) {
                SharedUtils.showtip(`操作失败: ${e.message}`, 'error');
                this.dom.statusEl.textContent = `❌ 操作出错`;
            }
            console.error(`赛车操作 '${action}' 失败 (ID: ${carId}):`, e.message);
            return false; // 操作失败，返回false
        }
    },
    
    // 获取俱乐部成员名称
    getMemberName(mid) {
        try {
            const map = (this.state.legionMembersMap || {});
            const m = map[String(mid)] || map[mid];
            return (m && (m.name || m.nickname || m.roleName)) || null;
        } catch { return null; }
    },
    
    // 确保俱乐部成员数据已加载
    async ensureLegionMembers() {
        try {
            // 防止重复请求
            if (this._membersLoading) {
                // 等待之前的加载完成
                let waitCount = 0;
                while (this._membersLoading && waitCount < 10) {
                    await new Promise(resolve => setTimeout(resolve, 100));
                    waitCount++;
                }
                return this.state.legionMembersMap || {};
            }
            
            this._membersLoading = true;
            
            // 检查是否有缓存数据
            const existing = this.state.legionMembersMap;
            if (existing && Object.keys(existing).length > 0) {
                this._membersLoading = false;
                return existing;
            }
            
            // 设置请求超时
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('获取俱乐部成员超时')), 5000);
            });
            
            const commandPromise = SharedUtils.sendCommand('legion_getinfo');
            const resp = await Promise.race([commandPromise, timeoutPromise]);
            
            if (!resp) {
                throw new Error('无响应数据');
            }
            
            if (resp && resp.code !== undefined && resp.code !== 0) {
                console.log(`获取俱乐部信息失败，错误码: ${resp.code}, 消息: ${resp.msg || '未知错误'}`);
                this._membersLoading = false;
                return existing || {};
            }
            
            // 简化获取路径，避免复杂的嵌套
            let rawMembers = [];
            if (resp._rawData) {
                if (resp._rawData.body?.info?.members) rawMembers = resp._rawData.body.info.members;
                else if (resp._rawData.info?.members) rawMembers = resp._rawData.info.members;
                else if (resp._rawData.members) rawMembers = resp._rawData.members;
                else if (resp._rawData.legionData?.members) rawMembers = resp._rawData.legionData.members;
            } else if (resp.data) {
                if (resp.data.body?.info?.members) rawMembers = resp.data.body.info.members;
                else if (resp.data.info?.members) rawMembers = resp.data.info.members;
                else if (resp.data.members) rawMembers = resp.data.members;
                else if (resp.data.legionData?.members) rawMembers = resp.data.legionData.members;
            } else {
                if (resp.info?.members) rawMembers = resp.info.members;
                else if (resp.members) rawMembers = resp.members;
                else if (resp.legionData?.members) rawMembers = resp.legionData.members;
            }
            
            let map = {};
            if (Array.isArray(rawMembers)) {
                rawMembers.forEach(m => {
                    if (m && m.roleId != null) {
                        map[String(m.roleId)] = m;
                    }
                });
            } else if (typeof rawMembers === 'object' && rawMembers) {
                Object.keys(rawMembers).forEach(k => {
                    const m = rawMembers[k];
                    if (m) {
                        const id = String(m.roleId ?? k);
                        if (id) map[id] = m;
                    }
                });
            }
            
            this.state.legionMembersMap = map;
            this._membersLoading = false;
            
            console.log(`成功获取俱乐部成员: ${Object.keys(map).length} 个`);
            return map;
        } catch (e) {
            console.error(`获取俱乐部成员失败: ${e.message}`);
            // 标记加载完成
            this._membersLoading = false;
            // 返回已有数据
            return this.state.legionMembersMap || {};
        }
    },
    
    // 打开护卫选择对话框
    openHelperDialog(car) {
        // 不使用async/await来避免阻塞主线程
        if (!car) return;
        if (Number(car.quality || 0) < 5) return SharedUtils.showtip('仅品阶≥5的车辆可设置护卫', 'warning');
        if (Number(car.sendAt || 0) !== 0) return SharedUtils.showtip('已发车车辆不可设置护卫', 'warning');
        
        // 初始化配置
        if (!this.state.helperSelectionByCarId) {
            this.state.helperSelectionByCarId = {};
        }
        
        // 创建弹窗
        let modal = document.getElementById('helper-dialog');
        let overlay = document.getElementById('global-ui-overlay');
        
        // 先创建UI
        if (!modal) {
            // 创建遮罩层
            overlay = document.createElement('div');
            overlay.id = 'global-ui-overlay';
            overlay.style.cssText = `
                position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); z-index: 99999;
                display: flex; align-items: center; justify-content: center;
            `;
            
            // 创建弹窗
            modal = document.createElement('div');
            modal.id = 'helper-dialog';
            modal.style.cssText = `
                position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%);
                background: #ffffff;
                color: #333333; border: 1px solid #e5e7eb; outline: 1px solid rgba(37,99,235,0.1);
                border-radius: 12px; padding: 12px; width: 86vw; max-width: 420px;
                box-shadow: 0 16px 48px rgba(0,0,0,0.1); box-sizing: border-box;
                z-index: 100000;
            `;
            
            modal.innerHTML = `
                <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; font-weight:700;">
                  <div style="font-weight:700; letter-spacing:.3px; color:#333333;">选择护卫</div>
                  <button id="helper-close" style="padding:4px 8px; border-radius:4px; border:none; background:#e5e7eb; color:#333333; cursor:pointer; font-size:12px;">关闭</button>
                </div>
                <div style="padding:6px 8px; border-bottom: 1px solid #e5e7eb; margin:0 1px 6px 1px;">
                  <input id="helper-search-input" placeholder="按名称或ID搜索" style="width:100%; padding:7px 10px; border-radius:8px; border: 1px solid #d1d5db; background: #ffffff; color: #333333; box-sizing: border-box;" />
                </div>
                <div id="helper-content" style="max-height:240px; overflow:auto; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px; background:#ffffff; color:#333333;">加载中...</div>
                <div style="display:flex; align-items:center; gap:8px; justify-content:flex-end; padding:8px 4px;">
                  <div style="flex:1; font-size:14px; color:#6b7280;">当前选择: <span id="helper-selected-name" style="color:#2563eb;">未选择</span></div>
                  <button id="helper-cancel" style="padding:6px 16px; border-radius:6px; border:none; background:#e5e7eb; color:#333333; cursor:pointer;">取消</button>
                  <button id="helper-confirm" style="padding:6px 16px; border-radius:6px; border:none; background:#2563eb; color:#ffffff; cursor:not-allowed; opacity:0.7;">确定</button>
                </div>
            `;
            
            document.body.appendChild(overlay);
            document.body.appendChild(modal);
        } else {
            overlay.style.display = 'flex';
            modal.style.display = 'block';
        }
        
        // 获取所有需要的DOM元素
        const contentEl = document.getElementById('helper-content');
        const selectedNameEl = document.getElementById('helper-selected-name');
        const cancelBtn = document.getElementById('helper-cancel');
        const confirmBtn = document.getElementById('helper-confirm');
        const searchInput = document.getElementById('helper-search-input');
        const closeBtn = document.getElementById('helper-close');
        
        // 确保DOM元素存在
        if (!contentEl || !selectedNameEl || !cancelBtn || !confirmBtn) {
            console.error('无法找到必要的DOM元素');
            SharedUtils.showtip('界面加载失败', 'error');
            return;
        }
        
        // 清除之前的事件监听器（防止多次绑定）
        const newCancelBtn = cancelBtn.cloneNode(true);
        cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
        const newConfirmBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
        const newSearchInput = searchInput.cloneNode(true);
        searchInput.parentNode.replaceChild(newSearchInput, searchInput);
        const newCloseBtn = closeBtn ? closeBtn.cloneNode(true) : null;
        if (closeBtn && newCloseBtn) {
            closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);
        }
        
        // 更新引用
        const updatedCancelBtn = newCancelBtn;
        const updatedConfirmBtn = newConfirmBtn;
        const updatedSearchInput = newSearchInput;
        const updatedCloseBtn = newCloseBtn;
        
        // 选中状态
        const selectedInit = String((this.state.helperSelectionByCarId || {})[String(car.carId)] || '');
        let selected = selectedInit;
        
        // 格式化数字函数
        const formatNumber = (num) => {
            const n = Number(num || 0);
            if (n >= 1e8) return (n / 1e8).toFixed(2) + '亿';
            if (n >= 1e4) return (n / 1e4).toFixed(2) + '万';
            return String(n);
        };
        
        // 更新选择UI
        const updateSelectionUI = (mid) => {
            // 重置所有行的高亮与圆点
            try {
                contentEl.querySelectorAll('div[data-mid]').forEach(row => {
                    row.style.background = 'rgba(255,255,255,0.06)';
                    row.style.border = '';
                    const dot = row.querySelector('span.__sel_dot');
                    if (dot) dot.style.background = '#6b7280';
                });
            } catch (e) {
                console.error('重置UI失败:', e);
            }
            
            // 应用当前选中项
            if (mid) {
                try {
                    const el = contentEl.querySelector(`div[data-mid="${mid}"]`);
                    if (el) {
                        el.style.transition = 'background .18s ease, border-color .18s ease';
                        el.style.background = 'rgba(37,99,235,0.18)';
                        el.style.border = '1px solid #2563eb';
                        const dot = el.querySelector('span.__sel_dot');
                        if (dot) dot.style.background = '#22c55e';
                        const nameText = this.getMemberName(mid) || mid;
                        selectedNameEl.textContent = nameText;
                        updatedConfirmBtn.disabled = false;
                        updatedConfirmBtn.textContent = `确定（${nameText}）`;
                        updatedConfirmBtn.style.opacity = '1';
                        updatedConfirmBtn.style.cursor = 'pointer';
                    }
                } catch (e) {
                    console.error('更新选中UI失败:', e);
                }
            } else {
                selectedNameEl.textContent = '未选择';
                updatedConfirmBtn.disabled = true;
                updatedConfirmBtn.textContent = '确定';
                updatedConfirmBtn.style.opacity = '0.7';
                updatedConfirmBtn.style.cursor = 'not-allowed';
            }
        };
        
        // 渲染列表
        const renderList = (keyword = '', membersMap = {}, cntMap = {}) => {
            try {
                const lower = String(keyword || '').trim().toLowerCase();
                const rows = Object.keys(membersMap).filter(mid => {
                    try {
                        const m = membersMap[mid];
                        const name = m?.name || m?.nickname || '';
                        return !lower || String(mid).includes(lower) || String(name).toLowerCase().includes(lower);
                    } catch (e) {
                        return false;
                    }
                }).map(mid => {
                    try {
                        const m = membersMap[mid];
                        const cnt = Number(cntMap[String(mid)] ?? 0);
                        const name = m?.name || m?.nickname || mid;
                        const power = Number(m?.power ?? m?.s_power ?? m?.custom?.s_power ?? 0);
                        const disabled = cnt >= 4;
                        const avatar = m?.headImg || m?.avatar || '/icons/xiaoyugan.png';
                        const dotColor = selected === mid ? '#22c55e' : '#6b7280';
                        return `<div data-mid="${mid}" data-disabled="${disabled ? '1' : ''}" style="display:flex; align-items:center; justify-content:space-between; padding:6px; margin:4px 0; background: rgba(249,250,251,0.8); border-radius:6px; border:1px solid #e5e7eb; cursor:${disabled?'not-allowed':'pointer'};">
                                    <div style="display:flex; align-items:center; gap:8px;">
                                      <img src="${avatar}" onerror="this.src='/icons/xiaoyugan.png'" style="width:22px;height:22px;border-radius:50%;object-fit:cover;" />
                                      <span class="__name">${name}</span>
                                    </div>
                                    <div style="display:flex; align-items:center; gap:8px;">
                                      <span style="font-size:12px; color:#6b7280;">战力 ${formatNumber(power)}</span>
                                      <span style="font-size:12px; color:${disabled?'#f59e0b':'#6b7280'};">当前护送 ${cnt}/4</span>
                                      <span class="__sel_dot" style="width:10px; height:10px; border-radius:50%; background:${dotColor}"></span>
                                    </div>
                                </div>`;
                    } catch (e) {
                        return '';
                    }
                }).filter(row => row).join(''); // 过滤空行
                
                contentEl.innerHTML = rows || '<div style="padding:6px;">俱乐部成员为空或加载失败</div>';
                
                // 绑定选择事件
                contentEl.querySelectorAll('div[data-mid]').forEach(el => {
                    el.addEventListener('click', function() {
                        const disabled = this.getAttribute('data-disabled') === '1';
                        if (disabled) return SharedUtils.showtip('该成员当前护卫次数已满', 'warning');
                        selected = this.getAttribute('data-mid') || '';
                        updateSelectionUI(selected);
                    });
                });
                
                // 初始选中项高亮
                updateSelectionUI(selected);
            } catch (e) {
                console.error('渲染列表失败:', e);
                contentEl.innerHTML = '<div style="padding:6px; color:#f43f5e;">加载失败，请重试</div>';
            }
        };
        
        // 关闭弹窗函数
        const closeModal = () => {
            try {
                if (modal) modal.style.display = 'none';
                if (overlay) overlay.style.display = 'none';
            } catch (e) {
                console.error('关闭弹窗失败:', e);
            }
        };
        
        // 绑定搜索事件
        updatedSearchInput.oninput = function() {
            // 延迟搜索，避免频繁更新
            clearTimeout(updatedSearchInput.searchTimer);
            updatedSearchInput.searchTimer = setTimeout(() => {
                // 重新获取数据进行搜索
                loadDataAndRender(this.value);
            }, 300);
        };
        
        // 绑定按钮事件
        updatedCancelBtn.onclick = closeModal;
        if (updatedCloseBtn) updatedCloseBtn.onclick = closeModal;
        
        updatedConfirmBtn.onclick = () => {
            try {
                if (selected) {
                    (this.state.helperSelectionByCarId || (this.state.helperSelectionByCarId = {}))[String(car.carId)] = String(selected);
                    const name = this.getMemberName(selected) || selected;
                    SharedUtils.showtip(`已设置护卫：${name}`, 'success');
                } else {
                    (this.state.helperSelectionByCarId || (this.state.helperSelectionByCarId = {}))[String(car.carId)] = 0;
                    SharedUtils.showtip('已取消护卫', 'info');
                }
                closeModal();
            } catch (e) {
                console.error('确认选择失败:', e);
                SharedUtils.showtip('设置护卫失败', 'error');
            }
        };
        
        // 点击遮罩关闭弹窗
        if (overlay) {
            overlay.style.cursor = 'pointer';
            overlay.onclick = function(e) {
                if (e.target === this) closeModal();
            };
        }
        
        // 加载数据并渲染
        const loadDataAndRender = (keyword = '') => {
            // 显示加载状态
            contentEl.innerHTML = '<div style="padding:6px; text-align:center;">加载中...</div>';
            
            // 使用Promise.all并行加载数据，优化性能
            Promise.all([
                // 获取成员数据，确保是Promise
                new Promise(resolve => {
                    try {
                        const result = this.ensureLegionMembers();
                        if (result && typeof result.then === 'function') {
                            // 如果返回的是Promise，就等待其完成
                            result.then(membersMap => resolve(membersMap || {})).catch(() => resolve({}));
                        } else {
                            // 如果返回的不是Promise，直接使用
                            resolve(result || {});
                        }
                    } catch (e) {
                        console.error('获取成员数据出错:', e);
                        resolve({});
                    }
                }),
                
                // 获取护卫次数，优化Promise处理
                new Promise(resolve => {
                    try {
                        SharedUtils.sendCommand('car_getmemberhelpingcnt').then(cntResp => {
                            try {
                                let cntMap = {};
                                // 简化数据提取逻辑
                                let rawMap = {};
                                
                                // 多层次数据提取，兼容不同格式
                                if (cntResp) {
                                    if (cntResp._rawData?.body?.memberHelpingCntMap) rawMap = cntResp._rawData.body.memberHelpingCntMap;
                                    else if (cntResp._rawData?.memberHelpingCntMap) rawMap = cntResp._rawData.memberHelpingCntMap;
                                    else if (cntResp.data?.body?.memberHelpingCntMap) rawMap = cntResp.data.body.memberHelpingCntMap;
                                    else if (cntResp.data?.memberHelpingCntMap) rawMap = cntResp.data.memberHelpingCntMap;
                                    else if (cntResp.body?.memberHelpingCntMap) rawMap = cntResp.body.memberHelpingCntMap;
                                    else if (cntResp.memberHelpingCntMap) rawMap = cntResp.memberHelpingCntMap;
                                }
                                
                                // 数据转换处理
                                if (Array.isArray(rawMap)) {
                                    rawMap.forEach(entry => {
                                        const id = String(entry?.roleId ?? entry?.id ?? '');
                                        if (id) cntMap[id] = Number(entry?.cnt ?? entry?.count ?? 0);
                                    });
                                } else if (typeof rawMap === 'object' && rawMap) {
                                    Object.keys(rawMap).forEach(k => {
                                        try {
                                            const v = rawMap[k];
                                            cntMap[String(k)] = Number(typeof v === 'object' ? (v?.cnt ?? v?.count ?? 0) : (v ?? 0));
                                        } catch (e) {}
                                    });
                                }
                                resolve(cntMap);
                            } catch (e) {
                                console.error('解析护卫次数失败:', e);
                                resolve({});
                            }
                        }).catch(e => {
                            console.error('获取护卫次数失败:', e);
                            resolve({});
                        });
                    } catch (e) {
                        console.error('创建获取护卫次数Promise失败:', e);
                        resolve({});
                    }
                })
            ]).then(([membersMap, cntMap]) => {
                // 确保成员数据和护卫次数数据是对象类型
                renderList(keyword, membersMap || {}, cntMap || {});
            }).catch(e => {
                console.error('加载数据失败:', e);
                contentEl.innerHTML = '<div style="padding:6px; color:#f43f5e;">加载失败，请重试</div>';
            });
        };
        
        // 开始加载数据
        loadDataAndRender('');
    },
    
    // 打开成员列表对话框
    openMembersDialog() {
        try {
            let modal = document.getElementById('members-dialog');
            let overlay = document.getElementById('global-ui-overlay');
            let contentEl, searchInput, closeBtn;
            
            if (!modal) {
                // 复用已有的遮罩层或创建新的
                if (!overlay) {
                    overlay = document.createElement('div');
                    overlay.id = 'global-ui-overlay';
                    overlay.style.cssText = `
                        position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                        background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); z-index: 99999;
                        display: flex; align-items: center; justify-content: center;
                    `;
                    document.body.appendChild(overlay);
                } else {
                    overlay.style.display = 'flex';
                }
                
                // 创建弹窗
                modal = document.createElement('div');
                modal.id = 'members-dialog';
                modal.style.cssText = `
                    position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%);
                    background: #ffffff;
                    color: #333333; border: 1px solid #e5e7eb; outline: 1px solid rgba(37,99,235,0.1);
                    border-radius: 12px; padding: 12px; width: 86vw; max-width: 420px;
                    box-shadow: 0 16px 48px rgba(0,0,0,0.1); box-sizing: border-box;
                    z-index: 100000;
                `;
                
                modal.innerHTML = `
                    <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; font-weight:700;">
                      <div style="font-weight:700; letter-spacing:.3px; color:#333333;">俱乐部成员</div>
                      <button id="members-close" style="padding:4px 8px; border-radius:4px; border:none; background:#e5e7eb; color:#333333; cursor:pointer; font-size:12px;">关闭</button>
                    </div>
                    <div style="padding:6px 8px; border-bottom: 1px solid #e5e7eb; margin:0 1px 6px 1px;">
                      <input id="members-search-input" placeholder="按名称或ID搜索" style="width:100%; padding:7px 10px; border-radius:8px; border: 1px solid #d1d5db; background: #ffffff; color: #333333; box-sizing: border-box;" />
                    </div>
                    <div id="members-content" style="max-height:240px; overflow:auto; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px; background:#ffffff; color:#333333;">加载中...</div>
                `;
                
                document.body.appendChild(modal);
                
                // 获取DOM元素
                contentEl = document.getElementById('members-content');
                searchInput = document.getElementById('members-search-input');
                closeBtn = document.getElementById('members-close');
                
                // 关闭弹窗函数
                const closeModal = () => {
                    try {
                        if (modal) modal.style.display = 'none';
                        if (overlay) overlay.style.display = 'none';
                    } catch (e) {
                        console.error('关闭弹窗失败:', e);
                    }
                };
                
                // 绑定关闭事件
                if (closeBtn) {
                    closeBtn.onclick = closeModal;
                }
                
                // 点击遮罩关闭弹窗
                if (overlay) {
                    overlay.onclick = function(e) {
                        if (e.target === this) closeModal();
                    };
                }
            } else {
                modal.style.display = 'block';
                if (overlay) overlay.style.display = 'flex';
                
                // 重新获取DOM元素
                contentEl = document.getElementById('members-content');
                searchInput = document.getElementById('members-search-input');
                closeBtn = document.getElementById('members-close');
            }
            
            // 确保contentEl存在
            if (!contentEl) {
                console.error('未找到内容容器元素');
                return;
            }
            
            const formatNumber = (num) => { const n = Number(num || 0); if (n >= 1e8) return (n / 1e8).toFixed(2) + '亿'; if (n >= 1e4) return (n / 1e4).toFixed(2) + '万'; return String(n); };
            
            // 渲染列表函数
            const renderList = (keyword = '', membersMap = {}, cntMap = {}) => {
                try {
                    const lower = String(keyword || '').trim().toLowerCase();
                    const rows = Object.keys(membersMap).filter(mid => {
                        const m = membersMap[mid];
                        const name = m?.name || m?.nickname || '';
                        return !lower || String(mid).includes(lower) || String(name).toLowerCase().includes(lower);
                    }).map(mid => {
                        const m = membersMap[mid];
                        const cnt = Number(cntMap[String(mid)] ?? 0);
                        const name = m?.name || m?.nickname || mid;
                        const power = Number(m?.power ?? m?.s_power ?? m?.custom?.s_power ?? 0);
                        const avatar = m?.headImg || m?.avatar || '/icons/xiaoyugan.png';
                        const role = m?.role || m?.position || '';
                        const roleText = role ? `<span style="font-size:11px; color:#60a5fa; margin-left:6px;">${role}</span>` : '';
                        return `<div data-mid="${mid}" style="display:flex; align-items:center; padding:6px; margin:4px 0; background: rgba(249,250,251,0.8); border-radius:6px; border:1px solid #e5e7eb;">
                                    <div style="display:flex; align-items:center; gap:8px; flex:1;">
                                      <img src="${avatar}" onerror="this.src='/icons/xiaoyugan.png'" style="width:22px;height:22px;border-radius:50%;object-fit:cover;" />
                                      <div style="flex:1; overflow:hidden;">
                                        <div style="display:flex; align-items:center;">
                                          <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:120px; display:inline-block;">${name}</span>
                                          ${roleText}
                                        </div>
                                      </div>
                                    </div>
                                    <div style="display:flex; align-items:center; gap:12px; margin-left:8px;">
                                      <span style="font-size:12px; color:#6b7280;">战力 ${formatNumber(power)}</span>
                                      <div style="font-size:12px; color:${cnt >= 4 ? '#f59e0b' : '#6b7280'};">当前护送 ${cnt}/4</div>
                                    </div>
                                </div>`;
                    }).join('');
                    contentEl.innerHTML = rows || '<div style="padding:6px;">俱乐部成员为空或加载失败</div>';
                } catch (e) {
                    console.error('渲染成员列表失败:', e);
                    contentEl.innerHTML = '<div style="padding:6px; color:#f43f5e;">加载失败，请重试</div>';
                }
            };
            
            // 异步加载数据
            const loadDataAndRender = (keyword = '') => {
                // 显示加载状态
                contentEl.innerHTML = '<div style="padding:6px; text-align:center;">加载中...</div>';
                
                // 使用Promise.all并行加载数据
                Promise.all([
                    // 获取成员数据
                    Promise.resolve().then(() => this.ensureLegionMembers()),
                    // 获取护卫次数
                    new Promise(resolve => {
                        SharedUtils.sendCommand('car_getmemberhelpingcnt').then(cntResp => {
                            try {
                                let cntMap = {};
                                // 简化数据提取逻辑
                                let rawMap = {};
                                if (cntResp) {
                                    if (cntResp._rawData?.body?.memberHelpingCntMap) rawMap = cntResp._rawData.body.memberHelpingCntMap;
                                    else if (cntResp._rawData?.memberHelpingCntMap) rawMap = cntResp._rawData.memberHelpingCntMap;
                                    else if (cntResp.data?.body?.memberHelpingCntMap) rawMap = cntResp.data.body.memberHelpingCntMap;
                                    else if (cntResp.data?.memberHelpingCntMap) rawMap = cntResp.data.memberHelpingCntMap;
                                    else if (cntResp.body?.memberHelpingCntMap) rawMap = cntResp.body.memberHelpingCntMap;
                                    else if (cntResp.memberHelpingCntMap) rawMap = cntResp.memberHelpingCntMap;
                                }
                                
                                // 转换数据格式
                                if (Array.isArray(rawMap)) {
                                    rawMap.forEach(entry => {
                                        const id = String(entry?.roleId ?? entry?.id ?? '');
                                        if (id) cntMap[id] = Number(entry?.cnt ?? entry?.count ?? 0);
                                    });
                                } else if (typeof rawMap === 'object' && rawMap) {
                                    Object.keys(rawMap).forEach(k => {
                                        try {
                                            const v = rawMap[k];
                                            cntMap[String(k)] = Number(typeof v === 'object' ? (v?.cnt ?? v?.count ?? 0) : (v ?? 0));
                                        } catch (e) {}
                                    });
                                }
                                resolve(cntMap);
                            } catch (e) {
                                console.error('解析护卫次数失败:', e);
                                resolve({});
                            }
                        }).catch(e => {
                            console.error('获取护卫次数失败:', e);
                            resolve({});
                        });
                    })
                ]).then(([membersMap, cntMap]) => {
                    renderList(keyword, membersMap || {}, cntMap || {});
                }).catch(e => {
                    console.error('加载成员数据失败:', e);
                    contentEl.innerHTML = '<div style="padding:6px; color:#f43f5e;">加载失败，请重试</div>';
                });
            };
            
            // 绑定搜索事件
            if (searchInput) {
                searchInput.oninput = function() {
                    // 延迟搜索，避免频繁更新
                    clearTimeout(searchInput.searchTimer);
                    searchInput.searchTimer = setTimeout(() => {
                        loadDataAndRender(this.value);
                    }, 300);
                };
            }
            
            // 开始加载数据
            loadDataAndRender('');
        } catch (e) {
            console.error('打开成员列表失败:', e);
            SharedUtils.showtip('打开成员列表失败', 'error');
        }
    },
    
    // 修改sendCar方法以支持护卫
    async sendCar(carId) {
        if (!this.isCarEventActive()) return SharedUtils.showtip('当前非活动时间 (周一至周三 6:00-20:00)', 'error');
        if (this.state.sendCount >= 4) return SharedUtils.showtip('今日发车次数已用完', 'error');
        
        const car = this.state.fullCarData.find(c => String(c.carId) === String(carId));
        if (!car) return SharedUtils.showtip('车辆不存在', 'error');
        
        // 获取设置的护卫ID
        const helperId = Number((this.state.helperSelectionByCarId || {})[String(carId)] || 0);
        
        // 如果操作成功，则重新查询数据
        if (await this.performCarAction('send', carId, false, helperId)) {
            // 发送成功后清除已选择的护卫设置
            if (this.state.helperSelectionByCarId && this.state.helperSelectionByCarId[String(carId)]) {
                delete this.state.helperSelectionByCarId[String(carId)];
            }
            setTimeout(() => this.queryClubCars(), 300);
        }
    }
};

CarModule.init();



// ===================== 藏品图鉴功能 =====================
async function collectionUpgrade(statusEl) {
        if (statusEl) statusEl.textContent = '🔄 开始执行藏品图鉴升级...';
        
        const delayBetweenRequests = 100; // 操作间隔时间
        let successCount = 0;
        let failCount = 0;
        
        // 生成需要处理的图鉴请求（完整版本）
        const generateCollectionRequests = () => {
            const requests = [];
            const seenRequests = new Set(); // 用于去重，格式 "seriesId_id_poolType"

            // 辅助函数，默认 poolType 为 2，除非明确指定
            function addRequest(seriesId, id, poolType = 2) {
                const key = `${seriesId}_${id}_${poolType}`;
                if (!seenRequests.has(key)) {
                    requests.push({ seriesId, id, poolType });
                    seenRequests.add(key);
                }
            }

            // 规则一：2系列对应ID是1-12，poolType 1
            for (let i = 1; i <= 12; i++) {
                addRequest(2, i, 1);
            }

            // 规则二：3系列对应id是1001-1015，poolType 1
            for (let i = 1001; i <= 1015; i++) {
                addRequest(3, i, 1);
            }

            // 规则三：40001系列对应多个离散的ID，poolType 3
            const series40001_ids = [
                10103, 11302, 10903, 10206, 11705, 10302, 10403, 11005, 11403, 11804,
                10503, 10603, 11102, 11504, 10702, 10805, 11204, 11604, 12005, 11904
            ];
            for (const id of series40001_ids) {
                addRequest(40001, id, 3);
            }
            
            // 规则四：新增6系列对应id是2001-2020，poolType 1
            for (let i = 2001; i <= 2020; i++) {
                addRequest(6, i, 1);
            }
            
            // 规则五：新增6系列对应id是3001-3010，poolType 1
            for (let i = 3001; i <= 3010; i++) {
                addRequest(6, i, 1);
            }

            // 规则六：根据精确映射表生成更多ID
            const rawPreciseMappings = {
                101: [10101,10102,1009,10103,2001], 113: [11307,11302,11301,11304,2003,1004],
                109: [10903,10901,10908,2002,1007,10902], 102: [10206,10201,10207,2004,1012,10202],
                117: [11702,11705,11703,11704], 103: [10308,10307,10302,10301,10304,2016,1003],
                104: [10403,10401,10404,10402,2013,1014], 110: [11005,11001,11006,2014,1011,11002],
                114: [11409,11408,11403,11401,11406,2015,1001,11402], 118: [11802, 11803, 11804, 11805],
                105: [10508,10509,10503,10501,10504,10502,2005,1013], 106: [10603,10601,10606,1002,10602],
                111: [11101,11102,11103,2006,11104], 115: [11504,11501,2007,1006,11502],
                119: [11903,11904,11905,3001], 107: [10711,10704,10712,10713,10714,10702,10701,10708,10707,10703,2012,1008],
                108: [10805,10801,10807,2009,1010,10802], 112: [11204,11201,2011,11203,11202],
                116: [11604,11601,11605,2010,1005,11602], 120: [12002,12006,12005,12003,12004]
            };

            for (const seriesId_str in rawPreciseMappings) {
                const seriesId = parseInt(seriesId_str, 10);
                const ids = rawPreciseMappings[seriesId_str];
                let minSuffix = Infinity, maxSuffix = -Infinity;
                const otherIds = new Set();

                for (const id of ids) {
                    if (Math.floor(id / 100) === seriesId && id % 100 > 0 && id % 100 < 100) {
                        const suffix = id % 100;
                        minSuffix = Math.min(minSuffix, suffix);
                        maxSuffix = Math.max(maxSuffix, suffix);
                    } else {
                        otherIds.add(id);
                    }
                }

                if (minSuffix !== Infinity && maxSuffix !== -Infinity) {
                    for (let suffix = minSuffix; suffix <= maxSuffix; suffix++) {
                        addRequest(seriesId, seriesId * 100 + suffix);
                    }
                }

                for (const id of otherIds) {
                    addRequest(seriesId, id);
                }
            }

            // 对请求进行排序，确保处理顺序一致
            return requests.sort((a, b) => {
                if (a.seriesId !== b.seriesId) return a.seriesId - b.seriesId;
                if (a.id !== b.id) return a.id - b.id;
                return a.poolType - b.poolType;
            });
        };
        
        const collectionRequestsToProcess = generateCollectionRequests();
        const totalAttempts = collectionRequestsToProcess.length;
        
        statusEl.textContent = `🔄 准备领取 ${totalAttempts} 个图鉴奖励...`;
        
        // 开始处理图鉴
        for (let i = 0; i < collectionRequestsToProcess.length; i++) {
            const request = collectionRequestsToProcess[i];
            const currentAttemptIndex = i + 1;
            
            statusEl.textContent = `🔄 (${currentAttemptIndex}/${totalAttempts}) 处理系列: ${request.seriesId}, ID: ${request.id}, 类型: ${request.poolType}`;
            
            try {
                const commandParams = {
                    id: request.id,
                    isAll: false,
                    poolType: request.poolType,
                    seriesId: request.seriesId
                };
                const activateResult = await SharedUtils.sendCommand('collection_activate', commandParams);
                
                if (activateResult.code === 0) {
                    successCount++;
                } else {
                    failCount++;
                }
            } catch (error) {
                failCount++;
                console.error(`处理图鉴失败:`, error);
            }
            
            await SharedUtils.delay(delayBetweenRequests / 1000); // 转换为秒
        }
        
        // 执行额外的领取操作
        statusEl.textContent = '✅ 图鉴奖励领取完成，开始执行额外领取...';
        
        // 1. 执行多个系列的系列奖励领取
        const seriesToClaim = [
            { seriesId: 2, poolType: 1 },
            { seriesId: 3, poolType: 1 },
            { seriesId: 40001, poolType: 3 }
        ];
        
        for (const series of seriesToClaim) {
            try {
                statusEl.textContent = `🔄 正在领取系列奖励 (seriesId: ${series.seriesId})...`;
                const seriesResult = await SharedUtils.sendCommand('collection_claimseries', {
                    seriesId: series.seriesId,
                    isAll: true,
                    poolType: series.poolType
                });
                if (seriesResult.code === 0) {
                    successCount++;
                }
            } catch (error) {
                console.error(`系列奖励 (${series.seriesId}) 领取失败:`, error);
            }
            await SharedUtils.delay(delayBetweenRequests / 1000);
        }
        
        // 2. 执行总览奖励领取
        try {
            statusEl.textContent = '🔄 正在领取总览奖励...';
            const totalResult = await SharedUtils.sendCommand('collection_claimtotal', {});
            if (totalResult.code === 0) {
                successCount++;
            }
        } catch (error) {
            console.error('总览奖励领取失败:', error);
        }
        await SharedUtils.delay(delayBetweenRequests / 1000);
        
        // 3. 执行30次升级操作
        statusEl.textContent = '🔄 开始执行30次升级操作...';
        for (let i = 1; i <= 30; i++) {
            statusEl.textContent = `🔄 升级操作 ${i}/30`;
            try {
                await SharedUtils.sendCommand('collection_activate', {
                    id: 1001,
                    isAll: false,
                    poolType: 1,
                    seriesId: 3
                });
            } catch (error) {
                console.log(`升级第 ${i} 次失败:`, error.message);
            }
            await SharedUtils.delay(0.05); // 50ms间隔
        }
        
        // 最终总结
        const finalSummary = `✅ 藏品图鉴升级完成！\n成功: ${successCount} 次 | 失败: ${failCount} 次\n已完成全部30次升级操作`;
        statusEl.textContent = finalSummary;
    }
    
    // ===================== 主任务执行逻辑 =====================
    let isTaskRunning = false;
    let genieSweepPerformed = false;
    async function executeTask(taskName, button) {
        if(isTaskRunning && (taskName.startsWith('daily-task-') || taskName === 'one-key-100')) {
             SharedUtils.showtip('已有任务在执行，请稍候', 'info');
             return;
        }

        const statusEl = button.closest('.task-section').querySelector('.status');
        const originalText = button.textContent;
        const allDailyButtons = dailyTaskList.querySelectorAll('.task-btn, input[type="checkbox"]');
        
        if(taskName !== 'toggle-ws-monitor' && taskName !== 'clear-ws-log' && taskName !== 'copy-all-ws-log') {
            button.disabled = true;
            button.textContent = '执行中...';
            if(statusEl) statusEl.textContent = '🚀 执行中...';
        }
        
        if (taskName === 'execute-daily-checked' || taskName === 'one-key-100') {
            isTaskRunning = true;
            genieSweepPerformed = false; 
            allDailyButtons.forEach(el => el.disabled = true);
        }

        try {
            const iso = window.__require?.('data-index');
            
            if(taskName === 'toggle-ws-monitor') {
                if(WSModule.isMonitoring) WSModule.stop(); else WSModule.start();
                return;
            }
            if(taskName === 'clear-ws-log') {
                WSModule.clear();
                return;
            }
            if(taskName === 'copy-all-ws-log') {
                WSModule.copyAll();
                return;
            }

            const ServerData = window.__require?.('ServerData');
            
            if (taskName.startsWith('start-fishing-')) {
                 const type = parseInt(taskName.split('-')[2]);
                const totalCount = parseInt(button.parentElement.querySelector('input').value) || 0;
                const typeName = type === 2 ? '高级钓鱼' : '普通钓鱼';

                if (type === 1 && totalCount > 0) {
                    let progress = 0;
                    const singlePulls = Math.min(totalCount, 3);
                    for (let i = 0; i < singlePulls; i++) {
                        try { await iso.ArtifactService.lottery({ lotteryNumber: 1, newFree: true, type: 1 }); } 
                        catch (e) { console.log('单次钓鱼尝试失败（正常现象）'); }
                        progress++;
                        statusEl.textContent = `${typeName} ${progress}/${totalCount}`;
                        await SharedUtils.delay(0.2);
                    }
                    const remainingCount = totalCount - singlePulls;
                    if (remainingCount > 0) {
                        for (let i = 0; i < Math.ceil(remainingCount / 10); i++) {
                            const batchSize = Math.min(10, remainingCount - i * 10);
                            if (batchSize <= 0) break;
                            await iso.ArtifactService.lottery({ lotteryNumber: batchSize, newFree: true, type: 1 });
                            progress += batchSize;
                            statusEl.textContent = `${typeName} ${Math.min(progress, totalCount)}/${totalCount}`;
                        }
                    }
                } else if (type === 2 && totalCount > 0) {
                    for (let i = 0; i < Math.ceil(totalCount / 10); i++) {
                        const batchSize = Math.min(10, totalCount - i * 10);
                        if (batchSize <= 0) break;
                        await iso.ArtifactService.lottery({ lotteryNumber: batchSize, newFree: true, type: 2 });
                        statusEl.textContent = `${typeName} ${Math.min((i + 1) * 10, totalCount)}/${totalCount}`;
                    }
                }
                statusEl.textContent = `✅ ${typeName}完成`;
			} else if (taskName === 'recruit') {
                const count = parseInt(button.parentElement.querySelector('input').value);
                if (count <= 0) {
                    statusEl.textContent = 'ℹ️ 次数为0';
                    return;
                }

                const tens = Math.floor(count / 10);
                const singles = count % 10;
                let progress = 0;

                // 1. 执行10连抽
                if (tens > 0) {
                    for (let i = 0; i < tens; i++) {
                        statusEl.textContent = `招募 ${progress + 10}/${count}`;
                        await iso.HeroService.recruit({ byClub: false, recruitNumber: 10, recruitType: 1 });
                        progress += 10;
                    }
                }

                // 2. 执行单抽 (使用 recruitType: 3)
                if (singles > 0) {
                    for (let i = 0; i < singles; i++) {
                        statusEl.textContent = `招募 ${progress + 1}/${count}`;
                        await iso.HeroService.recruit({ byClub: false, recruitNumber: 1, recruitType: 3 });
                        progress++;
                        await SharedUtils.delay(0.2); // 增加短暂延迟避免过快
                    }
                }
                
                statusEl.textContent = `✅ 招募完成`;	

            } else if (taskName.startsWith('open-box-')) {
                 const boxId = parseInt(taskName.split('-')[2]);
                const count = parseInt(button.parentElement.querySelector('input').value);
                const boxName = { 2001: '木质', 2002: '青铜', 2003: '黄金', 2004: '铂金' }[boxId];
                if (count <= 0 || count % 10 !== 0) {
                    SharedUtils.showtip('宝箱数量必须是10的倍数', 'error');
                    statusEl.textContent = '❌ 数量错误';
                    return;
                }
                for (let i = 0; i < count / 10; i++) {
                    await iso.ItemService.openBox({ itemId: boxId, number: 10 });
                    statusEl.textContent = `开启${boxName} ${(i + 1) * 10}/${count}`;
                }
                statusEl.textContent = `✅ ${boxName}开启完成`;
            } else if (taskName === 'starUp' || taskName === 'bookUpgrade') {
                const isStarUp = taskName === 'starUp';
                const service = isStarUp ? iso.HeroService : iso.BookService;
                const method = isStarUp ? 'heroUpgradeStar' : 'upgrade';
                const text = isStarUp ? '武将升星' : '升级图鉴';
                let totalCount = 0;
                const heroIds = [...Array.from({length: 20}, (_, i) => 101 + i), ...Array.from({length: 28}, (_, i) => 201 + i), ...Array.from({length: 14}, (_, i) => 301 + i)];
                for (const id of heroIds) {
                    for (let i = 0; i < 5; i++) {
                        try {
                            await service[method]({ heroId: id });
                            totalCount++;
                            statusEl.textContent = `${text}完成 ${totalCount} 次`;
                        } catch (e) { break; }
                    }
                }
                if (!isStarUp) try { await iso.BookService.claimPointReward({}); } catch (e) {}
                statusEl.textContent = `✅ ${text}完成`;
            } else if (taskName === 'tower') {
                if (ServerData?.ROLE?.levelId <= 50) { statusEl.textContent = '❌ 等级不足'; return; }
                await iso.TowerService.getInfo({});
                let totalClimbed = 0;
                while (true) {
                    const role = ServerData?.ROLE;
                    if (!role || role.tower.energy <= 0 || role.tower.id >= 4500) break;
                    try {
                        if (role.tower.id % 10 === 0 && !role.tower.reward[role.tower.id / 10]) {
                            await iso.TowerService.claimReward({ rewardId: role.tower.id / 10 });
                        }
                        await iso.FightService.startTower({});
                        totalClimbed++;
                        statusEl.textContent = `已爬${totalClimbed}层 | 体力:${role.tower.energy - 1}`;
                    } catch (e) {
                        await SharedUtils.delay(3);
                    }
                }
                statusEl.textContent = `✅ 爬塔完成，共${totalClimbed}层`;
            } else if (taskName === 'arena-start') {
                const count = parseInt(button.parentElement.querySelector('input').value) || 3;
                if (count < 1 || count > 99) { SharedUtils.showtip('次数需在1-99之间', 'error'); return; }
                statusEl.textContent = `⚔️ 准备开始...`;
                let success = 0;
                for (let i = 1; i <= count; i++) {
                    statusEl.textContent = `⚔️ 正在进行 (${i}/${count})`;
                    try {
                        const res1 = await SharedUtils.sendCommand('arena_getareatarget', { refresh: false });
                        const roleId = res1?._rawData?.roleList?.[0]?.roleId;
                        if (!roleId) throw new Error('未获取到目标ID');
                        await SharedUtils.sendCommand('fight_startareaarena', { targetId: roleId });
                        success++;
                        SharedUtils.showtip(`第${i}轮战斗成功`, 'success');
                    } catch (err) {
                        SharedUtils.showtip(`第${i}轮战斗失败: ${err.message}`, 'error');
                    }
                    if (i < count) await SharedUtils.delay(0.01);
                }
                statusEl.textContent = `✅ 完成: 总${count}轮, 成功${success}轮`;
            } else if (taskName === 'arena-winrate-battle') {
                const count = parseInt(button.parentElement.querySelector('input').value) || 1;
                if (count < 1 || count > 99) { SharedUtils.showtip('次数需在1-99之间', 'error'); return; }
                statusEl.textContent = `📊 正在获取对手胜率数据...`;
                
                try {
                    // 先获取对手列表
                    const res1 = await SharedUtils.sendCommand('arena_getareatarget', { refresh: false });
                    const roleList = res1?._rawData?.roleList;
                    
                    if (!roleList || roleList.length === 0) {
                        throw new Error('未获取到对手列表');
                    }
                    
                    // 获取胜率测试结果区域的内容
                    const winrateResultsEl = document.getElementById('winrate-results');
                    const winrateData = winrateResultsEl ? winrateResultsEl.innerHTML : '';
                    
                    // 解析胜率数据，找出胜率最高的对手
                    let highestWinRate = -1;
                    let bestOpponentId = null;
                    
                    // 尝试从胜率结果区域解析数据
                    if (winrateData) {
                        for (const role of roleList) {
                            // 简单搜索对手名称在胜率结果中的位置
                            const roleName = role.name || '';
                            const regex = new RegExp(`${roleName}.*胜率：(\d+(?:\.\d+)?)%`, 'i');
                            const match = winrateData.match(regex);
                            
                            if (match && match[1]) {
                                const winRate = parseFloat(match[1]);
                                if (winRate > highestWinRate) {
                                    highestWinRate = winRate;
                                    bestOpponentId = role.roleId;
                                }
                            }
                        }
                    }
                    
                    // 如果没有找到胜率数据，默认选择第一个对手
                    if (!bestOpponentId && roleList.length > 0) {
                        bestOpponentId = roleList[0].roleId;
                        SharedUtils.showtip('未找到胜率数据，使用第一个对手', 'info');
                    }
                    
                    if (!bestOpponentId) {
                        throw new Error('未找到合适的对手');
                    }
                    
                    // 开始与胜率最高的对手战斗
                    let success = 0;
                    for (let i = 1; i <= count; i++) {
                        statusEl.textContent = `⚔️ 正在与胜率最高对手战斗 (${i}/${count})`;
                        try {
                            await SharedUtils.sendCommand('fight_startareaarena', { targetId: bestOpponentId });
                            success++;
                            SharedUtils.showtip(`第${i}轮战斗成功`, 'success');
                        } catch (err) {
                            SharedUtils.showtip(`第${i}轮战斗失败: ${err.message}`, 'error');
                        }
                        if (i < count) await SharedUtils.delay(0.01);
                    }
                    statusEl.textContent = `✅ 胜率战斗完成: 总${count}轮, 成功${success}轮`;
                } catch (err) {
                    SharedUtils.showtip(`胜率战斗失败: ${err.message}`, 'error');
                    statusEl.textContent = `❌ 胜率战斗失败`;
                }
            } else if (taskName === 'club-boss') {
                const count = parseInt(document.getElementById('club-boss-count').textContent);
                if (count <= 0) { statusEl.textContent = `ℹ️ 次数为0`; return; }
                for (let i = 1; i <= count; i++) {
                    statusEl.textContent = `⚔️ 挑战Boss (${i}/${count})`;
                    await iso.FightService.startLegionBoss({});
                    await SharedUtils.delay(0.5);
                }
                statusEl.textContent = `✅ Boss挑战完成`;
            
            } else if (taskName === 'claim-activity') {
                statusEl.textContent = '🎁 领取每日奖励...';
                for (const taskId of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
                    await iso.TaskService.claimDailyPoint({ taskId: taskId }); await SharedUtils.delay(0.1);
                }
                statusEl.textContent = '🎁 领取每周奖励...';
                await iso.TaskService.claimDailyReward({ rewardId: 0 }); await SharedUtils.delay(0.1);
                await iso.TaskService.claimWeekReward({ rewardId: 0 });
                statusEl.textContent = `✅ 活跃奖励领取完毕`;

            } else if (taskName.startsWith('daily-task-') || taskName === 'execute-daily-checked' || taskName === 'one-key-100') {
                const taskFuncs = {
                    'daily-task-hangup-combined': { 
                        func: async () => { 
                            // 先加钟4次
                            for(let i=0; i<4; i++) { 
                                await iso.SystemService.myShareCallback({ isSkipShareCard: true, type: 2 }); 
                                await SharedUtils.delay(0.2); 
                            } 
                            // 然后连续收菜5次
                            for(let i=0; i<5; i++) { 
                                await iso.SystemService.claimHangUpReward({}); 
                                if(i<4) await SharedUtils.delay(1);
                            }
                            // 收完以后再进行4次加钟
                            for(let i=0; i<4; i++) { 
                                await iso.SystemService.myShareCallback({ isSkipShareCard: true, type: 2 }); 
                                await SharedUtils.delay(0.2); 
                            } 
                        }, 
                        label: '收菜5次、加钟' 
                    },
                    'daily-task-bottle-renew': { func: async () => { await iso.BottleHelperService.stop({ bottleType: -1 }); await SharedUtils.delay(0.2); await iso.BottleHelperService.start({ bottleType: -1 }); }, label: '续罐子' },
                    'daily-task-bottle-claim': { func: () => iso.BottleHelperService.claim({}), label: '收盐罐' },
                    'daily-task-combined-quick': { 
                        func: async () => { 
                            // 领取邮件
                            await iso.MailService.claimAllAttachment({ category: 0 }); 
                            await SharedUtils.delay(0.2);
                            // 俱乐部签到
                            await iso.LegionService.signIn({}); 
                            await SharedUtils.delay(0.2);
                            // 好友金币
                            await iso.FriendService.batch({ friendId: 0 }); 
                            await SharedUtils.delay(0.2);
                            // 领取每日福利
                            await iso.SystemService.signInReward({}); 
                            await SharedUtils.delay(0.2); 
                            await iso.DiscountService.claimReward({ discountId: 1 }); 
                            await SharedUtils.delay(0.2); 
                            await iso.CardService.claimReward({ cardId: 1 }); 
                            await SharedUtils.delay(0.2); 
                            // 领取珍宝阁每日免费珍品
                            try {
                                await SharedUtils.sendCommand('collection_claimfreereward', {});
                                console.log('✅ 成功领取珍宝阁每日免费珍品');
                            } catch (e) {
                                console.log('领取珍宝阁免费珍品时发生错误（可能已领取）:', e.message);
                            }
                            await SharedUtils.delay(0.2); 
                            await iso.SystemService.myShareCallback({ isSkipShareCard: false, type: 1 }); 
                        }, 
                        label: '邮件、签到、赠金币、福利、珍宝阁' 
                    },
                    'daily-task-boss': { 
                        func: () => {
                            const weekDay = SharedUtils.getFormatDate(Date.now()).getUTCDay();
                            const bossId = [9904, 9905, 9901, 9902, 9903, 9904, 9905][weekDay];
                            return iso.FightService.startBoss({ bossId: bossId });
                        }, label: '每日咸王考验'
                    },
                    'daily-task-gold': { 
                        func: async () => { 
                            const GOLD_TASK_ID = 6;
                            let executedCount = 0;
                            
                            try {
                                // 初始检查任务状态
                                console.log('[智能点金] 初始检查服务器任务状态...');
                                const initialClaimResult = await SharedUtils.sendCommand('task_claimdailypoint', { taskId: GOLD_TASK_ID });
                                
                                // 如果任务已经完成，直接返回
                                if (initialClaimResult?.code === 700020 || initialClaimResult?._rawData?.role?.dailyTask?.complete?.hasOwnProperty(GOLD_TASK_ID.toString())) {
                                    console.log('[智能点金] 任务已完成，无需执行');
                                    return;
                                }
                                
                                console.log('[智能点金] 开始智能点金，每次执行前检查任务状态...');
                                
                                // 最多尝试执行3次点金，但每次执行前都检查任务状态
                                while (executedCount < 3) {
                                    // 执行前再次检查任务状态
                                    const claimResult = await SharedUtils.sendCommand('task_claimdailypoint', { taskId: GOLD_TASK_ID });
                                    
                                    // 如果任务已完成，立即停止
                                    if (claimResult?.code === 700020 || claimResult?._rawData?.role?.dailyTask?.complete?.hasOwnProperty(GOLD_TASK_ID.toString())) {
                                        console.log(`[智能点金] 任务已完成，已执行${executedCount}次点金，停止继续操作`);
                                        break;
                                    }
                                    
                                    // 任务未完成，执行一次点金
                                    console.log(`[智能点金] 执行第${executedCount+1}/3次点金`);
                                    try {
                                        await iso.SystemService.buyGold({ buyNum: 1 });
                                        executedCount++;
                                        console.log(`[智能点金] 第${executedCount}次点金执行成功`);
                                    } catch (buyError) {
                                        console.error(`[智能点金] 第${executedCount+1}次点金执行失败:`, buyError.message);
                                        // 如果是付费相关错误，可以考虑停止操作
                                        if (buyError.message?.includes('钻石') || buyError.message?.includes('付费')) {
                                            console.log('[智能点金] 检测到付费错误，停止继续操作');
                                            break;
                                        }
                                    }
                                    
                                    await SharedUtils.delay(1); // 增加延迟以确保状态更新
                                }
                                
                                console.log(`[智能点金] 智能点金完成，共执行${executedCount}次点金操作`);
                            } catch (error) {
                                console.error('[智能点金] 点金过程中发生异常:', error.message);
                            }
                        }, 
                        label: '点金三次'
                    },

                    'daily-task-quiz': {
                        func: async () => {
                            const data = await iso.StudyService.startGame({});
                            const gameData = data.getData();
                            for (let idx = 0; idx < gameData.questionList.length; idx++) {
                                const question = gameData.questionList[idx];
                                let answer = tiku[question.question] || (Math.floor(2 * Math.random()) + 1);
                                await iso.StudyService.answer({ id: gameData.role.study.id, option: [answer], questionId: [question.id] });
                                await SharedUtils.delay(1);
                            }
                            for (let rewardId = 1; rewardId <= 10; rewardId++) { await iso.StudyService.claimReward({ rewardId: rewardId }); await SharedUtils.delay(0.2); }
                        }, label: '自动答题'
                    },
                    'daily-task-genie-tickets': { func: async () => { for(let i=0; i<3; i++){ await SharedUtils.sendCommand('genie_buysweep', {}); await SharedUtils.delay(0.2); } }, label: '领取扫荡券' },
                    'daily-task-genie-sweep': { 
                        func: async (statusEl) => { 
                            // 第一步：发送一个无害指令来触发服务器数据同步
                            if (statusEl) statusEl.textContent = '🔄 同步服务器数据...';
                            await SharedUtils.sendCommand('System_GetTime', {});
                            
                            // 等待片刻，让客户端的 ServerData 完成更新
                            await SharedUtils.delay(1);
                            
                            const ServerData = window.__require('ServerData');
                            if (!ServerData || !ServerData.ROLE || !ServerData.ROLE.statisticsTime) {
                                throw new Error('无法访问 ServerData.ROLE.statisticsTime 对象');
                            }

                            let statisticsTime = ServerData.ROLE.statisticsTime;
                            
                            // 尝试序列化和反序列化以创建标准对象，解决可能的属性访问问题
                            try {
                                statisticsTime = JSON.parse(JSON.stringify(statisticsTime));
                            } catch (e) {
                                console.warn('[灯神扫荡] 警告：无法将 statisticsTime 转换为标准 JSON 对象。尝试直接访问。', e);
                            }
                            
                            const Factions = { 1: '魏国', 2: '蜀国', 3: '吴国', 4: '群雄' };
                            let sweptCount = 0;
                            let alreadyDoneCount = 0;
                            
                            // 检查是否所有阵营今日都已完成
                            let allDoneToday = true;
                            for(let i = 1; i <= 4; i++) {
                                const taskKey = `genie:daily:free:${i}`;
                                const completionTimestamp = statisticsTime[taskKey];
                                
                                const isToday = (ts) => {
                                    if (typeof ts !== 'number' || isNaN(ts) || ts <= 0) return false;
                                    const date = new Date(ts * 1000);
                                    const today = new Date();
                                    return date.getFullYear() === today.getFullYear() &&
                                           date.getMonth() === today.getMonth() &&
                                           date.getDate() === today.getDate();
                                };
                                
                                if (!isToday(completionTimestamp)) {
                                    allDoneToday = false;
                                    break;
                                }
                            }
                            
                            // 如果所有阵营今日都已完成，显示跳过信息
                            if (allDoneToday) {
                                if (statusEl) statusEl.textContent = '✅ 今日已完成灯神扫荡，本次跳过。';
                                return;
                            }
                            
                            // 否则执行未完成的免费扫荡
                            for(let i = 1; i <= 4; i++) {
                                const factionName = Factions[i];
                                const taskKey = `genie:daily:free:${i}`;
                                
                                await SharedUtils.delay(0.3);
                                
                                if (statusEl) statusEl.textContent = `🔄 检查 ${factionName} 状态...`;
                                
                                const completionTimestamp = statisticsTime[taskKey];
                                
                                const isToday = (ts) => {
                                    if (typeof ts !== 'number' || isNaN(ts) || ts <= 0) return false;
                                    const date = new Date(ts * 1000);
                                    const today = new Date();
                                    return date.getFullYear() === today.getFullYear() &&
                                           date.getMonth() === today.getMonth() &&
                                           date.getDate() === today.getDate();
                                };
                                
                                if (!isToday(completionTimestamp)) {
                                    if (statusEl) statusEl.textContent = `🚀 执行 ${factionName} 免费扫荡...`;
                                    try {
                                        const sweepResult = await SharedUtils.sendCommand('genie_sweep', {genieId: i, sweepCnt: 1});
                                        if (sweepResult.code === 0) {
                                            sweptCount++;
                                            if (statusEl) statusEl.textContent = `✅ 已成功扫荡 ${factionName}。`;
                                            await SharedUtils.delay(1);
                                        } else {
                                            const errorMessage = sweepResult.msg || `未知错误 (Code: ${sweepResult.code})`;
                                            if (statusEl) statusEl.textContent = `❌ ${factionName} 扫荡失败: ${errorMessage}`;
                                            await SharedUtils.delay(1);
                                        }
                                    } catch (sweepError) {
                                        if (statusEl) statusEl.textContent = `❌ ${factionName} 扫荡异常: ${sweepError.message}`;
                                        await SharedUtils.delay(1);
                                    }
                                } else {
                                    alreadyDoneCount++;
                                }
                            }
                        }, 
                        label: '灯神扫荡' 
                    },
                    'daily-task-box': { func: () => iso.ItemService.openBox({ itemId: 2001, number: 10 }), label: '开启10木箱'},
                    'daily-task-recruit': {
                        func: async () => {
                            // 智能招募判断逻辑
                            const RECRUIT_TASK_ID = 4;
                            let shouldExecuteRecruit = false;
                            
                            try {
                                // 第一步：试探性领取奖励以检查任务状态
                                console.log('[智能招募] 检查服务器任务状态...');
                                const claimResult = await SharedUtils.sendCommand('task_claimdailypoint', { taskId: RECRUIT_TASK_ID });
                                
                                // 检查是否已完成
                                if (claimResult?.code === 700020 || claimResult?._rawData?.role?.dailyTask?.complete?.hasOwnProperty(RECRUIT_TASK_ID.toString())) {
                                    console.log('[智能招募] 任务已完成，无需执行');
                                    return; // 任务已完成，直接返回
                                }
                                
                                shouldExecuteRecruit = true;
                            } catch (error) {
                                // 异常情况也视为任务未完成
                                shouldExecuteRecruit = true;
                            }
                            
                            // 第二步：如果需要执行招募
                            if (shouldExecuteRecruit) {
                                console.log('[智能招募] 任务未完成，开始招募...');
                                const ServerData = window.__require?.('ServerData');
                                const freeRecruitTimestamp = ServerData?.ROLE?.statisticsTime?.['recruit:one:free'] || 0;
                                const isToday = (ts) => {
                                    if (!ts) return false;
                                    const date = new Date(ts * 1000);
                                    const today = new Date();
                                    return date.getFullYear() === today.getFullYear() &&
                                           date.getMonth() === today.getMonth() &&
                                           date.getDate() === today.getDate();
                                };
                                const freeUsedToday = isToday(freeRecruitTimestamp);
                                
                                if (freeUsedToday) {
                                    // 免费已用，执行1次付费单抽
                                    console.log('[智能招募] 免费次数已用，执行1次付费单抽');
                                    await SharedUtils.sendCommand('hero_recruit', { byClub: false, recruitNumber: 1, recruitType: 1 });
                                } else {
                                    // 免费未用，执行1次免费 + 1次付费
                                    console.log('[智能招募] 免费次数未用，执行1免+1付');
                                    await SharedUtils.sendCommand('hero_recruit', { byClub: false, recruitNumber: 1, recruitType: 3 });
                                    await SharedUtils.delay(0.2);
                                    await SharedUtils.sendCommand('hero_recruit', { byClub: false, recruitNumber: 1, recruitType: 1 });
                                }
                            }
                        }, label: '执行2次招募'
                    },
                    'daily-task-arena': { func: () => {
                        return new Promise(async (resolve) => {
                            console.log('正在进行3次竞技场战斗...');
                            
                            // 先进入竞技场，确保即使没有先进入页面也能正常战斗
                            try {
                                console.log('正在进入竞技场...');
                                await SharedUtils.sendCommand('arena_startarea', {});
                                await SharedUtils.delay(1);
                                console.log('已成功进入竞技场');
                            } catch(e) {
                                console.log('进入竞技场失败，但继续尝试战斗:', e);
                            }
                            
                            let success = 0;
                            
                            // 使用与arena-start按钮相同的实现逻辑
                            for (let i = 1; i <= 3; i++) {
                                try {
                                    // 先获取目标ID
                                    const res1 = await SharedUtils.sendCommand('arena_getareatarget', { refresh: false });
                                    const roleId = res1?._rawData?.roleList?.[0]?.roleId;
                                    
                                    if (!roleId) {
                                        console.log(`竞技场战斗 ${i}/3 失败: 未获取到目标ID`);
                                        continue;
                                    }
                                    
                                    // 然后进行战斗
                                    await SharedUtils.sendCommand('fight_startareaarena', { targetId: roleId });
                                    success++;
                                    console.log(`竞技场战斗 ${i}/3 成功`);
                                } catch (err) {
                                    console.log(`竞技场战斗 ${i}/3 失败:`, err.message);
                                }
                                await SharedUtils.delay(0.1);
                            }
                            
                            console.log(`竞技场战斗完成: 总3轮, 成功${success}轮`);
                            resolve();
                        });
                    }, label: '进行3次竞技场战斗'
                    },
                    'daily-task-buy-bronze-box': { func: () => SharedUtils.sendCommand('store_buy', { goodsId: 1 }), label: '购买青铜宝箱' }
                };
                
                let tasksToRun = [];
                if (taskName === 'one-key-100') {
                    tasksToRun = dailyTasksConfig
                        .filter(t => t.task !== 'daily-task-quiz')
                        .map(t => taskFuncs[t.task]);
                } else {
                    const singleTask = taskName.startsWith('daily-task-') ? taskName : null;
                    if(singleTask) {
                        if (taskFuncs[singleTask]) tasksToRun.push(taskFuncs[singleTask]);
                    } else {
                        dailyTaskList.querySelectorAll('input[type="checkbox"]:checked').forEach(checkbox => {
                            const taskKey = checkbox.dataset.taskName;
                            if(taskFuncs[taskKey]) tasksToRun.push(taskFuncs[taskKey]);
                        });
                    }
                }

                if (tasksToRun.length === 0) { statusEl.textContent = `ℹ️ 没有可执行任务`; return; }
                
                // 重置genieSweepPerformed标记，允许每次独立执行任务时都能检查灯神扫荡状态
                if (taskName.startsWith('daily-task-')) {
                    genieSweepPerformed = false;
                }

                if (taskName === 'one-key-100') {
                    // 先执行所有主任务
                    const mainTasks = tasksToRun.filter(t => t.label !== '收菜5次、加钟');

                    for(let i=0; i < mainTasks.length; i++) {
                        const task = mainTasks[i];
                        statusEl.textContent = `🔄 (${i+1}/${mainTasks.length}) ${task.label}...`;
                        try {
                            await task.func();
                            await SharedUtils.delay(0.5);
                        } catch(e) { console.log(`任务 ${task.label} 失败:`, e); }
                    }

                    // 然后单独执行5次收菜
                    let hangupCount = 0;
                    const hangupTask = { func: () => iso.SystemService.claimHangUpReward({}), label: '单次收菜'};
                    // 执行5次收菜
                    for(let i=0; i<5; i++) {
                        statusEl.textContent = `🥬 收菜 (${i+1}/5)，等待1s...`;
                        await hangupTask.func();
                        if(i < 4) await SharedUtils.delay(1);
                    }
                    statusEl.textContent = '🔄 正在加钟...';
                    for(let i=0; i<4; i++) { await iso.SystemService.myShareCallback({ isSkipShareCard: true, type: 2 }); await SharedUtils.delay(0.2); }
                    statusEl.textContent = '🎁 领取活跃奖励...';
                    await executeTask('claim-activity', button);

                } else {
                    for(let i = 0; i < tasksToRun.length; i++) {
                        const task = tasksToRun[i];
                        if(task.label === '灯神扫荡' && genieSweepPerformed) continue;
                        
                        statusEl.textContent = `🔄 (${i+1}/${tasksToRun.length}) ${task.label}...`;
                        try { 
                            // 对于灯神扫荡任务，传递statusEl参数
                            if(task.label === '灯神扫荡') {
                                await task.func(statusEl);
                                // 只有在批量执行多个任务时才设置标记，避免在同一批任务中重复执行
                                if (tasksToRun.length > 1) {
                                    genieSweepPerformed = true;
                                }
                            } else {
                                await task.func(); 
                            }
                            await SharedUtils.delay(0.5); 
                        } 
                        catch(e) { console.log(`任务 ${task.label} 失败 (可能已完成):`, e); }
                    }
                }
                statusEl.textContent = `✅ ${taskName === 'one-key-100' ? '100活跃度任务' : '任务'}执行完毕`;
            }
        } catch (error) {
            console.error('任务执行错误:', error);
            statusEl.textContent = '❌ 执行出错!';
        } finally {
            if (taskName === 'execute-daily-checked' || taskName === 'one-key-100') {
                isTaskRunning = false;
                allDailyButtons.forEach(el => el.disabled = false);
            }
            button.disabled = false;
            button.textContent = originalText;
        }
    }
    
    // 藏品图鉴升级任务处理
    function handleCollectionUpgrade(taskName, button) {
        if (taskName === 'collectionUpgrade') {
            const originalText = button.textContent;
            button.disabled = true;
            button.textContent = '处理中...';
            
            collectionUpgrade(button).catch(error => {
                console.error('藏品图鉴升级错误:', error);
                button.textContent = '❌ 执行出错!';
            }).finally(() => {
                setTimeout(() => {
                    button.disabled = false;
                    button.textContent = originalText;
                }, 1000);
            });
            return true;
        }
        return false;
    }
    
    // ===================== 宝库助战任务处理 =====================
    function handleTreasureAssist(taskName) {
        if (taskName === 'treasure-assist') {
            TreasureAssistModule.handleMainButtonClick();
            return true;
        }
        return false;
    }
    
    function handlePvPWinrate(taskName) {
        if (taskName === 'arena-winrate') {
            PvPWinrateModule.handleMainButtonClick();
            return true;
        }
        return false;
    }
    
    // ===================== 总事件监听器 =====================
    panel.addEventListener('click', (e) => {
        const button = e.target.closest('.task-btn');
        if (button?.dataset.task) {
            // 先尝试处理特殊任务
            if (handleCollectionUpgrade(button.dataset.task, button)) {
                return; // 如果是藏品图鉴任务，直接返回
            }
            if (handleTreasureAssist(button.dataset.task)) {
                return; // 如果是宝库助战任务，直接返回
            }
            if (handlePvPWinrate(button.dataset.task)) {
                return; // 如果是胜率测试任务，直接返回
            }
            // 处理其他任务
            executeTask(button.dataset.task, button);
        }
    });
    
    // ===================== 宝库助战模块 =====================
    const TreasureAssistModule = {
        isRunning: false,
        dom: {},
        stats: { attempted: 0, success: 0, fail: 0 },
        delayWhenRoomFound: 1000,
        delayWhenNoRoom: 1000,
        
        init() {
            this.dom = {
                startButton: document.getElementById('treasure-start-assist-btn'),
                logEl: document.getElementById('treasure-assist-log'),
                attemptedEl: document.getElementById('treasure-attempted-count'),
                successEl: document.getElementById('treasure-success-count'),
                failEl: document.getElementById('treasure-fail-count'),
                levelCheckboxes: document.querySelectorAll('input[name="treasure-level"]'),
                switchCheckbox: document.getElementById('treasure-switch-team-checkbox'),
                teamSelect: document.getElementById('treasure-team-select')
            };
            
            this.dom.switchCheckbox.addEventListener('change', (e) => {
                this.dom.teamSelect.disabled = !e.target.checked;
            });
        },
        
        log(message) {
            this.dom.logEl.innerHTML = `<div>${new Date().toLocaleTimeString()}: ${message}</div>` + this.dom.logEl.innerHTML;
        },
        
        updateStats() {
            this.dom.attemptedEl.textContent = this.stats.attempted;
            this.dom.successEl.textContent = this.stats.success;
            this.dom.failEl.textContent = this.stats.fail;
        },
        
        getSelectedLevels() {
            const s = [];
            this.dom.levelCheckboxes.forEach(c => {
                if(c.checked){
                    if(c.value === 'below_7'){
                        [1,2,4,5].forEach(l=>s.push(l))
                    } else {
                        s.push(parseInt(c.value))
                    }
                }
            });
            return [...new Set(s)];
        },
        
        async start() {
            if (this.isRunning) return;
            
            this.isRunning = true;
            this.dom.startButton.textContent = '停止助战';
            this.dom.startButton.classList.add('stop');
            this.dom.levelCheckboxes.forEach(cb => cb.disabled = true);
            this.dom.switchCheckbox.disabled = true;
            this.dom.teamSelect.disabled = true;
            this.stats = { attempted: 0, success: 0, fail: 0 };
            this.updateStats();
            this.log('脚本启动！');
            this.mainLoop();
        },
        
        stop() {
            this.isRunning = false;
            this.dom.startButton.textContent = '开始助战';
            this.dom.startButton.classList.remove('stop');
            this.dom.levelCheckboxes.forEach(cb => cb.disabled = false);
            this.dom.switchCheckbox.disabled = false;
            this.dom.teamSelect.disabled = !this.dom.switchCheckbox.checked;
            this.log('脚本已停止。');
        },
        
        async mainLoop() {
            if (!this.isRunning) return;

            const targetLevels = this.getSelectedLevels();
            if (targetLevels.length === 0) {
                this.log('错误：未选择任何助战层数！');
                this.stop();
                return;
            }

            let nextDelay = this.delayWhenNoRoom;
            try {
                this.log(`正在查找 ${targetLevels.join(',')} 层房间...`);
                const hallResponse = await SharedUtils.sendCommand('bosstower_gethall', {});
                const rooms = hallResponse?._rawData?.recommendRoleList || [];
                const targetRoom = rooms.find(room => targetLevels.includes(room.towerId));

                if (targetRoom) {
                    this.log(`找到 ${targetRoom.towerId} 层房间: [${targetRoom.name}]`);
                    this.stats.attempted++;
                    
                    // 核心简化：每次都检查是否需要切换阵容
                    if (this.dom.switchCheckbox.checked) {
                        const teamIdToSwitch = this.dom.teamSelect.value;
                        this.log(`正在切换到阵容 ${teamIdToSwitch}...`);
                        await SharedUtils.sendCommand('presetteam_saveteam', { teamId: parseInt(teamIdToSwitch, 10) });
                        await SharedUtils.sendCommand('presetteam_getinfo', {});
                        this.log(`已切换到阵容 ${teamIdToSwitch} 并刷新状态！`);
                    }

                    this.log("正在进入房间并获取当前阵容...");
                    
                    const joinRequest = {
                        teamCfgId: 6,
                        setting: { name: "", notice: "", secret: 0, apply: 0, applyList: [] },
                        param: 0,
                        custom: { leaderId: String(targetRoom.id), teamId: targetRoom.teamId }
                    };
                    const joinResponse = await SharedUtils.sendCommand("matchteam_create", joinRequest);

                    const players = joinResponse?._rawData?.teamInfo?.fightRoleBase;
                    if (!players || players.length === 0) throw new Error("进房后玩家列表为空。");
                    const myPlayerInfo = players.find(p => p.roleId !== targetRoom.id);
                    if (!myPlayerInfo) throw new Error("无法从房间信息中定位自己的ID。");
                    const myRoleId = myPlayerInfo.roleId;
                    
                    const teamInfoResponse = await SharedUtils.sendCommand(
                        "role_gettargetteam",
                        { cCMonsterId: 0, targetId: myRoleId, teamType: 11 }
                    );

                    const teamData = teamInfoResponse?._rawData?.teamInfo;
                    const heroesObject = teamData?.team;
                    const weaponId = teamData?.weaponId;
                    if (!heroesObject || typeof heroesObject !== 'object' || !weaponId) throw new Error("无法解析阵容信息。");
                    
                    const battleTeam = {};
                    for (const index in heroesObject) { battleTeam[index] = heroesObject[index].id; }
                    
                    if (Object.keys(battleTeam).length < 1) throw new Error("解析出的阵容为空。");
                    const myTeamConfig = { battleTeam, lordWeaponId: weaponId };
                    this.log("阵容获取成功，开始助战！");
                    
                    const fightResponse = await SharedUtils.sendCommand('team_setteam', {
                        ...myTeamConfig, 
                        teamType: 11, 
                        cCMonsterId: 0 
                    });
                    
                    const isSuccess = fightResponse?._rawData?.body?.battleData?.result?.isWin;
                    
                    if (isSuccess) {
                        this.stats.success++;
                        this.log(`助战 ${targetRoom.towerId} 层 <strong style="color:var(--success);">成功</strong>！`);
                    } else {
                        this.stats.fail++;
                        this.log(`助战 ${targetRoom.towerId} 层 <strong style="color:var(--error);">失败</strong>或平局。`);
                    }
                    
                } else {
                    this.log('未找到符合条件的房间。');
                }
            } catch (error) {
                this.log(`错误: ${error.message}`);
                this.stats.fail++;
            } finally {
                nextDelay = this.delayWhenNoRoom;
                this.updateStats();
                setTimeout(() => this.mainLoop(), nextDelay);
            }
        },
        
        handleMainButtonClick() {
            if (this.isRunning) {
                this.stop();
            } else {
                this.start();
            }
        }
    };
    
    // ===================== 阵容助手模块 =====================
    const LineupModule = {
        currentTeamId: 1,
        currentRoleId: null,  // 当前角色ID，用于阵容隔离
        availableTeams: [1, 2, 3, 4, 5, 6],
        currentTeamInfo: null,
        savedLineups: [],
        roleHeroesData: {},
        artifactBooks: {},  // 鱼灵数据
        pearlMap: {},       // 珍珠数据
        heroDict: {
            101: { name: "司马懿", type: "魏国" },
            102: { name: "郭嘉", type: "魏国" },
            103: { name: "关羽", type: "蜀国" },
            104: { name: "诸葛亮", type: "蜀国" },
            105: { name: "周瑜", type: "吴国" },
            106: { name: "太史慈", type: "吴国" },
            107: { name: "吕布", type: "群雄" },
            108: { name: "华佗", type: "群雄" },
            109: { name: "甄姬", type: "魏国" },
            110: { name: "黄月英", type: "蜀国" },
            111: { name: "孙策", type: "吴国" },
            112: { name: "贾诩", type: "群雄" },
            113: { name: "曹仁", type: "魏国" },
            114: { name: "姜维", type: "蜀国" },
            115: { name: "孙坚", type: "吴国" },
            116: { name: "公孙瓒", type: "群雄" },
            117: { name: "典韦", type: "魏国" },
            118: { name: "赵云", type: "蜀国" },
            119: { name: "大乔", type: "吴国" },
            120: { name: "张角", type: "群雄" },
            121: { name: "鲁肃", type: "吴国" },
            201: { name: "徐晃", type: "魏国" },
            202: { name: "荀彧", type: "魏国" },
            203: { name: "典韦", type: "魏国" },
            204: { name: "张飞", type: "蜀国" },
            205: { name: "赵云", type: "蜀国" },
            206: { name: "庞统", type: "蜀国" },
            207: { name: "鲁肃", type: "吴国" },
            208: { name: "陆逊", type: "吴国" },
            209: { name: "甘宁", type: "吴国" },
            210: { name: "貂蝉", type: "群雄" },
            211: { name: "董卓", type: "群雄" },
            212: { name: "张角", type: "群雄" },
            213: { name: "张辽", type: "魏国" },
            214: { name: "夏侯惇", type: "魏国" },
            215: { name: "许褚", type: "魏国" },
            216: { name: "夏侯渊", type: "魏国" },
            217: { name: "魏延", type: "蜀国" },
            218: { name: "黄忠", type: "蜀国" },
            219: { name: "马超", type: "蜀国" },
            220: { name: "马岱", type: "蜀国" },
            221: { name: "吕蒙", type: "吴国" },
            222: { name: "黄盖", type: "吴国" },
            223: { name: "蔡文姬", type: "魏国" },
            224: { name: "小乔", type: "吴国" },
            225: { name: "袁绍", type: "群雄" },
            226: { name: "华雄", type: "群雄" },
            227: { name: "颜良", type: "群雄" },
            228: { name: "文丑", type: "群雄" },
            301: { name: "周泰", type: "吴国" },
            302: { name: "许攸", type: "魏国" },
            303: { name: "于禁", type: "魏国" },
            304: { name: "张星彩", type: "蜀国" },
            305: { name: "关银屏", type: "蜀国" },
            306: { name: "关平", type: "蜀国" },
            307: { name: "程普", type: "吴国" },
            308: { name: "张昭", type: "吴国" },
            309: { name: "陆绩", type: "吴国" },
            310: { name: "吕玲绮", type: "群雄" },
            311: { name: "潘凤", type: "群雄" },
            312: { name: "邢道荣", type: "群雄" },
            313: { name: "祝融夫人", type: "蜀国" },
            314: { name: "孟获", type: "蜀国" },
        },
        weaponDict: {
            1: "一支穿云箭",
            2: "皮鞋手机",
            3: "懦弱百合",
            4: "正义喇叭",
            5: "祖传大饼",
            6: "冰镇啤酒",
            7: "导演话筒",
            8: "驱蚊花露水",
            9: "止痒花露水",
        },
        fishDict: {
            // 红色鱼灵
            1101: "黄金锦鲤", 1102: "利刃", 1103: "惊涛", 1104: "骇浪", 1105: "星驰",
            1106: "公同心", 1107: "母同心", 1108: "公协力", 1109: "母协力", 1110: "月光",
            1111: "公铁血", 1112: "母铁血", 1113: "公丹心", 1114: "母丹心", 1115: "巨灵",
            1116: "公剑胆", 1117: "母剑胆", 1118: "璇玑", 1119: "公琴心", 1120: "母琴心",
            1121: "回响",
            // 橙色鱼灵
            1201: "龙鱼·幽影", 1202: "龙鱼·青龙", 1203: "龙鱼·火镰", 1204: "龙鱼·无双",
            1205: "龙鱼·永霜", 1206: "龙鱼·八卦", 1207: "龙鱼·紫电", 1208: "龙鱼·青囊",
            1209: "龙鱼·洛神", 1210: "龙鱼·机神", 1211: "龙鱼·霸王", 1212: "龙鱼·蚀骨",
            1213: "龙鱼·坚盾", 1214: "龙鱼·麒麟", 1215: "龙鱼·古锭", 1216: "龙鱼·义从",
            1217: "龙鱼·恶来", 1218: "龙鱼·龙胆", 1219: "龙鱼·国色", 1220: "龙鱼·天公",
            // 紫色鱼灵
            1301: "月尾", 1302: "焰神", 1303: "红蝶", 1304: "赤羽", 1305: "千年笛",
            // 蓝色鱼灵
            1401: "四带胡椒", 1402: "鬼狮子鱼", 1403: "黑斑雀鲷", 1404: "诅咒花椒",
            1405: "九斑刺豚", 1406: "魔鬼刺镰", 1407: "黄背刺鲷", 1408: "黑鳍刺鲷",
            1409: "长棘刺鲷", 1410: "粒突箱鲀", 1411: "大跳跳鱼", 1412: "蓝心胖头",
            // 绿色鱼灵
            1501: "钱胡椒", 1502: "狮子鱼", 1503: "塔雀鲷", 1504: "紫斑鳅", 1505: "密刺豚", 1506: "长鳍镰",
            // 白色鱼灵
            1601: "胖头鱼", 1602: "青刺鲷", 1603: "跳跳鱼", 1604: "箱豚鱼",
        },
        currentWeaponId: null,  // 当前阵容的玩具ID
        
        // 进阶阈值配置：等级达到多少需要进阶
        LEVEL_ORDER_THRESHOLDS: [
            { level: 100, order: 1 },
            { level: 200, order: 2 },
            { level: 300, order: 3 },
            { level: 500, order: 4 },
            { level: 700, order: 5 },
            { level: 900, order: 6 },
            { level: 1100, order: 7 },
            { level: 1300, order: 8 },
            { level: 1500, order: 9 },
            { level: 1800, order: 10 },
            { level: 2100, order: 11 },
            { level: 2400, order: 12 },
            { level: 2800, order: 13 },
            { level: 3200, order: 14 },
            { level: 3600, order: 15 },
            { level: 4000, order: 16 },
            { level: 4500, order: 17 },
            { level: 5000, order: 18 },
            { level: 5500, order: 19 },
        ],
        UPGRADE_OPTIONS: [50, 10, 5, 1],
        
        // 科技最大等级
        LEGION_TECH_MAX_LEVEL: {
            101: 60, 102: 50, 103: 40, 104: 30, 105: 20, 106: 20, 107: 20, 108: 20, 109: 30, 110: 30, 111: 30, 112: 30, 113: 30, 114: 30,
            201: 60, 202: 50, 203: 40, 204: 30, 205: 20, 206: 20, 207: 20, 208: 20, 209: 30, 210: 30, 211: 30, 212: 30, 213: 30, 214: 30,
            301: 60, 302: 50, 303: 40, 304: 30, 305: 20, 306: 20, 307: 20, 308: 20, 309: 30, 310: 30, 311: 30, 312: 30, 313: 30, 314: 30,
            401: 60, 402: 50, 403: 40, 404: 30, 405: 20, 406: 20, 407: 20, 408: 20, 409: 30, 410: 30, 411: 30, 412: 30, 413: 30, 414: 30,
            501: 60, 502: 50, 503: 40, 504: 30, 505: 20, 506: 20, 507: 20, 508: 20, 509: 30, 510: 30, 511: 30, 512: 30, 513: 30, 514: 30,
            601: 60, 602: 50, 603: 40, 604: 30, 605: 20, 606: 20, 607: 20, 608: 20, 609: 30, 610: 30, 611: 30, 612: 30, 613: 30, 614: 30,
        },
        // 科技类型到科技ID的映射
        LEGION_TECH_TYPE_MAP: {
            1: [101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114],
            2: [201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214],
            3: [301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314],
            4: [401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414],
            5: [501, 502, 503, 504, 505, 506, 507, 508, 509, 510, 511, 512, 513, 514],
            6: [601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611, 612, 613, 614],
        },
        // 科技重置类型映射
        LEGION_TECH_RESET_TYPE_MAP: {
            1: [101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114],
            2: [601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611, 612, 613, 614],
            3: [501, 502, 503, 504, 505, 506, 507, 508, 509, 510, 511, 512, 513, 514],
            4: [201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214],
            5: [401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414],
            6: [301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314],
        },
        
        // 获取下一个进阶阈值等级
        getNextOrderLevel(currentLevel) {
            for (const threshold of this.LEVEL_ORDER_THRESHOLDS) {
                if (currentLevel < threshold.level) {
                    return threshold.level;
                }
            }
            return null;
        },
        
        // 根据等级获取当前阶数
        getOrder(level) {
            let order = 0;
            for (const threshold of this.LEVEL_ORDER_THRESHOLDS) {
                if (level >= threshold.level) {
                    order = threshold.order;
                } else {
                    break;
                }
            }
            return order;
        },
        
        // 比较两个淬炼配置是否不同（返回 true 表示需要应用）
        compareQuenches(savedQuenches, currentQuenches) {
            // 如果当前没有淬炼配置，但保存的有，需要应用
            if (Object.keys(savedQuenches).length === 0) return false;
            
            // 比较每个孔位的属性
            for (const [slotId, savedSlot] of Object.entries(savedQuenches)) {
                const currentSlot = currentQuenches[slotId];
                
                // 如果保存的孔位有属性，但当前的没有或属性不同，需要应用
                if (savedSlot.attrId && savedSlot.attrNum) {
                    if (!currentSlot || 
                        currentSlot.attrId !== savedSlot.attrId || 
                        currentSlot.attrNum !== savedSlot.attrNum) {
                        return true;
                    }
                }
            }
            
            // 检查是否当前有额外的不需要的淬炼
            for (const [slotId, currentSlot] of Object.entries(currentQuenches)) {
                const savedSlot = savedQuenches[slotId];
                
                // 如果当前有淬炼但保存的没有，需要应用（清空）
                if (currentSlot.attrId && currentSlot.attrNum) {
                    if (!savedSlot || !savedSlot.attrId) {
                        return true;
                    }
                }
            }
            
            return false;
        },
        
        // 带重试的命令发送方法
        async retryCommand(cmd, params, maxRetries = 3, delayMs = 500) {
            let lastError = null;
            for (let i = 0; i < maxRetries; i++) {
                try {
                    const result = await SharedUtils.sendCommand(cmd, params);
                    return { success: true, result };
                } catch (e) {
                    lastError = e;
                    console.log(`[阵容助手] 命令 ${cmd} 第 ${i + 1} 次尝试失败:`, e.message || e);
                    if (i < maxRetries - 1) {
                        await SharedUtils.delay(delayMs / 1000);
                    }
                }
            }
            return { success: false, error: lastError };
        },
        
        // 同步俱乐部科技（修复版：重置后刷新状态，添加验证）
        async syncLegionResearch(targetResearch) {
            if (!targetResearch || Object.keys(targetResearch).length === 0) {
                return { success: true, message: '无科技数据需要同步' };
            }
            
            console.log('[阵容助手] 开始同步科技...');
            
            // 获取当前科技状态
            let roleInfo = await SharedUtils.sendCommand('role_getroleinfo', {});
            let role = roleInfo?.role || roleInfo?._rawData?.role || roleInfo?.body?.role || roleInfo;
            let currentResearch = role?.legionResearch || {};
            
            // 收集需要重置和升级的科技类型
            const typesToReset = new Set();
            const typesToUpgrade = new Set();
            
            for (const type of [1, 2, 3, 4, 5, 6]) {
                const resetTechIds = this.LEGION_TECH_RESET_TYPE_MAP[type];
                for (const techId of resetTechIds) {
                    const currentLevel = currentResearch[techId] || 0;
                    const targetLevel = targetResearch[techId] || 0;
                    if (currentLevel !== targetLevel && (currentLevel > 0 || targetLevel > 0)) {
                        typesToReset.add(type);
                        break;
                    }
                }
                
                const techIds = this.LEGION_TECH_TYPE_MAP[type];
                for (const techId of techIds) {
                    const currentLevel = currentResearch[techId] || 0;
                    const targetLevel = targetResearch[techId] || 0;
                    if (currentLevel !== targetLevel && (currentLevel > 0 || targetLevel > 0)) {
                        typesToUpgrade.add(type);
                        break;
                    }
                }
            }
            
            if (typesToReset.size === 0 && typesToUpgrade.size === 0) {
                console.log('[阵容助手] 科技配置已匹配，无需调整');
                return { success: true, message: '科技配置已匹配，无需调整' };
            }
            
            console.log(`[阵容助手] 需要重置的类型: ${[...typesToReset].join(', ')}`);
            console.log(`[阵容助手] 需要升级的类型: ${[...typesToUpgrade].join(', ')}`);
            
            // 先重置需要调整的科技类型
            for (const type of typesToReset) {
                try {
                    await SharedUtils.sendCommand('legion_resetresearch', {
                        advanced: false,
                        type: type
                    });
                    console.log(`[阵容助手] 已重置科技类型 ${type}`);
                    await SharedUtils.delay(0.3); // 等待服务器同步
                } catch (err) {
                    console.error(`[阵容助手] 重置科技类型 ${type} 失败:`, err);
                }
            }
            
            // 重置后重新获取科技状态
            if (typesToReset.size > 0) {
                await SharedUtils.delay(0.5);
                roleInfo = await SharedUtils.sendCommand('role_getroleinfo', {});
                role = roleInfo?.role || roleInfo?._rawData?.role || roleInfo?.body?.role || roleInfo;
                currentResearch = role?.legionResearch || {};
                console.log('[阵容助手] 已刷新科技状态');
            }
            
            // 升级科技
            let techApplied = 0;
            const sortedTypes = [...typesToUpgrade].sort((a, b) => a - b);
            
            for (const type of sortedTypes) {
                const techIds = this.LEGION_TECH_TYPE_MAP[type];
                for (const techId of techIds) {
                    const targetLevel = targetResearch[techId] || 0;
                    if (targetLevel <= 0) continue;
                    
                    // 每次升级前获取最新状态
                    const freshInfo = await SharedUtils.sendCommand('role_getroleinfo', {});
                    const freshRole = freshInfo?.role || freshInfo?._rawData?.role || freshInfo?.body?.role || freshInfo;
                    const freshResearch = freshRole?.legionResearch || {};
                    let currentLevel = freshResearch[techId] || 0;
                    
                    if (currentLevel >= targetLevel) continue;
                    
                    const maxLevel = this.LEGION_TECH_MAX_LEVEL[techId];
                    
                    try {
                        // 如果目标等级 >= 满级，直接用 isMax 一次升满
                        if (targetLevel >= maxLevel) {
                            await SharedUtils.sendCommand('legion_research', {
                                isMax: true,
                                researchId: techId
                            });
                            techApplied++;
                            console.log(`[阵容助手] 科技 ${techId} 已升满`);
                        } else {
                            // 非满级：逐级升级直到目标等级
                            while (currentLevel < targetLevel) {
                                await SharedUtils.sendCommand('legion_research', {
                                    isMax: false,
                                    researchId: techId
                                });
                                currentLevel++;
                            }
                            techApplied++;
                            console.log(`[阵容助手] 科技 ${techId} 已升级到 ${targetLevel} 级`);
                        }
                    } catch (err) {
                        console.error(`[阵容助手] 升级科技 ${techId} 失败:`, err);
                    }
                }
            }
            
            // 验证最终结果
            await SharedUtils.delay(0.3);
            const finalInfo = await SharedUtils.sendCommand('role_getroleinfo', {});
            const finalRole = finalInfo?.role || finalInfo?._rawData?.role || finalInfo?.body?.role || finalInfo;
            const finalResearch = finalRole?.legionResearch || {};
            
            let mismatched = [];
            for (const [techId, targetLevel] of Object.entries(targetResearch)) {
                const actualLevel = finalResearch[techId] || 0;
                if (targetLevel > 0 && actualLevel !== targetLevel) {
                    mismatched.push(`${techId}: 期望${targetLevel}实际${actualLevel}`);
                }
            }
            
            if (mismatched.length > 0) {
                console.warn(`[阵容助手] 科技不匹配: ${mismatched.join(', ')}`);
                SharedUtils.showtip(`部分科技未同步成功`, 'warning');
            } else if (techApplied > 0) {
                SharedUtils.showtip(`已同步 ${techApplied} 项俱乐部科技`, 'success');
            }
            
            return { success: true, message: '科技同步完成' };
        },
        
        init() {
            this.loadSavedLineups();
            this.renderTeamButtons();
            this.bindEvents();
        },
        
        // 通用重试执行器 - 每个步骤独立重试（优化版：更短延迟）
        async retryStep(stepName, stepFn, verifyFn, maxRetries = 3) {
            for (let i = 0; i < maxRetries; i++) {
                try {
                    console.log(`[阵容助手] ${stepName} - 尝试 ${i + 1}/${maxRetries}`);
                    const execResult = await stepFn();
                    
                    // 如果执行函数返回 skipVerify，直接成功
                    if (execResult?.skipVerify) {
                        console.log(`[阵容助手] ${stepName} - 跳过验证（无需操作）`);
                        return { success: true };
                    }
                    
                    await SharedUtils.delay(0.1);  // 缩短等待时间
                    
                    const verifyResult = await verifyFn();
                    if (verifyResult.success) {
                        console.log(`[阵容助手] ${stepName} - 成功`);
                        return { success: true };
                    }
                    console.log(`[阵容助手] ${stepName} - 验证失败: ${verifyResult.message}`);
                } catch (e) {
                    console.error(`[阵容助手] ${stepName} - 执行失败:`, e);
                }
                // 只在失败时等待，且时间缩短
                if (i < maxRetries - 1) {
                    await SharedUtils.delay(0.2);
                }
            }
            return { success: false };
        },
        
        // 获取当前角色数据
        async fetchRoleData() {
            const result = await this.retryCommand('role_getroleinfo', {}, 3, 500);
            const role = result?.result?.role || result?.result?._rawData?.role || 
                         result?.result?.body?.role || result?.result || {};
            return {
                heroes: role?.heroes || {},
                artifactBooks: role?.artifactBooks || {},
                pearlMap: role?.pearlMap || {},
                legionResearch: role?.legionResearch || {}
            };
        },
        
        // 获取当前阵容数据
        async fetchTeamData() {
            const result = await this.retryCommand('presetteam_getinfo', {}, 3, 500);
            const info = result?.result?.presetTeamInfo || result?.presetTeamInfo || {};
            const teamInfo = info?.presetTeamInfo?.[this.currentTeamId]?.teamInfo || 
                            info?.[this.currentTeamId]?.teamInfo || {};
            const weaponId = info?.presetTeamInfo?.[this.currentTeamId]?.weapon?.weaponId ||
                            info?.[this.currentTeamId]?.weapon?.weaponId || null;
            return { teamInfo, weaponId };
        },
        
        async applyLineup(idx) {
            const lineup = this.savedLineups[idx];
            if (!lineup) return;
            
            const statusEl = document.getElementById('lineup-status');
            statusEl.textContent = '🔄 应用中...';
            
            try {
                // 步骤0: 切换槽位
                if (lineup.teamId !== this.currentTeamId) {
                    await this.retryCommand('presetteam_saveteam', { teamId: lineup.teamId }, 3, 500);
                    this.currentTeamId = lineup.teamId;
                    await SharedUtils.delay(0.5);
                }
                
                const targetHeroes = lineup.heroes;
                const targetHeroIds = new Set(targetHeroes.map(h => h.heroId));
                
                // 步骤1: 调整武将位置
                await this._stepAdjustHeroes(targetHeroes, targetHeroIds, statusEl);
                
                // 步骤2: 应用武将等级
                await this._stepApplyLevels(targetHeroes, statusEl);
                
                // 步骤3: 应用鱼灵
                await this._stepApplyFish(targetHeroes, statusEl);
                
                // 步骤4: 应用鱼珠技能
                await this._stepApplyPearlSkills(targetHeroes, statusEl);
                
                // 步骤5: 应用玩具
                await this._stepApplyWeapon(lineup.weaponId, statusEl);
                
                // 步骤6: 应用装备淬炼
                await this._stepApplyQuench(targetHeroes, statusEl);
                
                // 步骤7: 应用科技
                if (lineup.legionResearch && Object.keys(lineup.legionResearch).length > 0) {
                    statusEl.textContent = '🔄 同步科技...';
                    await this.syncLegionResearch(lineup.legionResearch);
                }
                
                // 步骤8: 保存阵容
                await this.retryCommand('presetteam_saveteam', { teamId: this.currentTeamId }, 3, 500);
                
                statusEl.textContent = '✅ 就绪';
                await this.refreshTeamInfo();
                SharedUtils.showtip('阵容已应用', 'success');
                
            } catch (e) {
                statusEl.textContent = '❌ 应用失败';
                SharedUtils.showtip('应用失败: ' + e.message, 'error');
                console.error('[阵容助手] 应用失败:', e);
            }
        },
        
        // 步骤1: 调整武将位置（优化版）
        async _stepAdjustHeroes(targetHeroes, targetHeroIds, statusEl) {
            statusEl.textContent = '🔄 调整武将位置...';
            
            // 一次性获取数据
            let roleData = await this.fetchRoleData();
            let teamData = await this.fetchTeamData();
            
            // 构建attachmentUid映射
            const attachmentToHero = {};
            for (const [id, hero] of Object.entries(roleData.heroes)) {
                if (hero.attachmentUid && hero.attachmentUid !== -1) {
                    attachmentToHero[hero.attachmentUid] = Number(id);
                }
            }
            
            // attachmentUid交换 - 每对独立重试
            for (const targetHero of targetHeroes) {
                if (!targetHero.attachmentUid || targetHero.attachmentUid === -1) continue;
                
                // 检查是否已经正确
                if (attachmentToHero[targetHero.attachmentUid] === targetHero.heroId) continue;
                
                await this.retryStep(
                    `交换武将淬炼(${targetHero.heroId})`,
                    async () => {
                        let currentHolderId = attachmentToHero[targetHero.attachmentUid];
                        if (currentHolderId && currentHolderId !== targetHero.heroId) {
                            await SharedUtils.sendCommand('hero_exchange', {
                                heroId: currentHolderId,
                                targetHeroId: targetHero.heroId
                            });
                            // 更新本地缓存
                            attachmentToHero[targetHero.attachmentUid] = targetHero.heroId;
                        } else {
                            return { skipVerify: true };
                        }
                    },
                    async () => {
                        const freshData = await this.fetchRoleData();
                        const hero = freshData.heroes[String(targetHero.heroId)];
                        if (hero?.attachmentUid === targetHero.attachmentUid) {
                            return { success: true };
                        }
                        return { success: false, message: 'attachmentUid不匹配' };
                    },
                    3
                );
            }
            
            // 调整阵容位置 - 批量处理
            for (const targetHero of targetHeroes) {
                const currentHero = teamData.teamInfo[targetHero.position];
                
                // 如果位置正确，跳过
                if (currentHero?.heroId === targetHero.heroId) continue;
                
                await this.retryStep(
                    `调整位置${targetHero.position + 1}`,
                    async () => {
                        const freshTeamData = await this.fetchTeamData();
                        const currentSlotHero = freshTeamData.teamInfo[targetHero.position];
                        
                        if (currentSlotHero?.heroId === targetHero.heroId) {
                            return { skipVerify: true };
                        }
                        
                        // 如果该武将在其他位置，先下阵
                        for (let pos = 0; pos < 5; pos++) {
                            const h = freshTeamData.teamInfo[pos];
                            if (h?.heroId === targetHero.heroId) {
                                await SharedUtils.sendCommand('hero_gobackbattle', { slot: pos });
                                break;
                            }
                        }
                        
                        // 下阵当前位置的武将（如果不在目标阵容中）
                        if (currentSlotHero?.heroId && !targetHeroIds.has(currentSlotHero.heroId)) {
                            await SharedUtils.sendCommand('hero_gobackbattle', { slot: targetHero.position });
                        }
                        
                        // 上阵目标武将
                        await SharedUtils.sendCommand('hero_gointobattle', {
                            heroId: targetHero.heroId,
                            slot: targetHero.position
                        });
                    },
                    async () => {
                        teamData = await this.fetchTeamData();
                        const slotHero = teamData.teamInfo[targetHero.position];
                        if (slotHero?.heroId === targetHero.heroId) {
                            return { success: true };
                        }
                        return { success: false, message: `位置${targetHero.position}武将不正确` };
                    },
                    3
                );
            }
        },
        
        // 步骤2: 应用武将等级（优化版：按进阶点分段升级）
        async _stepApplyLevels(targetHeroes, statusEl) {
            const hasLevelData = targetHeroes.some(h => h.level && h.level > 0);
            if (!hasLevelData) return;
            
            statusEl.textContent = '🔄 调整等级...';
            let applied = 0;
            
            const roleData = await this.fetchRoleData();
            
            for (const targetHero of targetHeroes) {
                if (!targetHero.level || targetHero.level <= 0) continue;
                
                const heroData = roleData.heroes[String(targetHero.heroId)];
                let currentLevel = heroData?.level || 1;
                
                if (currentLevel === targetHero.level) continue;
                
                const result = await this.retryStep(
                    `等级武将${targetHero.heroId}`,
                    async () => {
                        const freshData = await this.fetchRoleData();
                        const freshHero = freshData.heroes[String(targetHero.heroId)];
                        let lvl = freshHero?.level || 1;
                        let order = freshHero?.order || 0;
                        
                        if (lvl === targetHero.level) return { skipVerify: true };
                        
                        // 等级高于目标，重生
                        if (lvl > targetHero.level) {
                            await SharedUtils.sendCommand('hero_rebirth', { heroId: targetHero.heroId });
                            lvl = 1;
                            order = 0;
                        }
                        
                        // 获取所有需要经过的进阶点
                        const orderPoints = this.LEVEL_ORDER_THRESHOLDS
                            .map(t => t.level)
                            .filter(l => l > lvl && l <= targetHero.level);
                        
                        // 分段升级：每段升到下一个进阶点或目标等级
                        const segments = [...orderPoints, targetHero.level];
                        
                        for (const targetLvl of segments) {
                            // 先确保当前进阶状态正确
                            const expectedOrder = this.getOrder(lvl);
                            while (order < expectedOrder) {
                                await SharedUtils.sendCommand('hero_heroupgradeorder', { heroId: targetHero.heroId });
                                order++;
                            }
                            
                            // 升级到目标等级（使用允许的步长）
                            while (lvl < targetLvl) {
                                const remaining = targetLvl - lvl;
                                // 优先使用大步长：50 > 10 > 5 > 1
                                let step = 1;
                                if (remaining >= 50) step = 50;
                                else if (remaining >= 10) step = 10;
                                else if (remaining >= 5) step = 5;
                                
                                await SharedUtils.sendCommand('hero_heroupgradelevel', {
                                    heroId: targetHero.heroId,
                                    upgradeNum: step
                                });
                                lvl += step;
                            }
                        }
                        
                        // 最后确保进阶完成
                        const finalOrder = this.getOrder(lvl);
                        while (order < finalOrder) {
                            await SharedUtils.sendCommand('hero_heroupgradeorder', { heroId: targetHero.heroId });
                            order++;
                        }
                    },
                    async () => {
                        const freshData = await this.fetchRoleData();
                        const level = freshData.heroes[String(targetHero.heroId)]?.level || 0;
                        if (level === targetHero.level) return { success: true };
                        return { success: false, message: `等级${level}!=${targetHero.level}` };
                    },
                    3
                );
                
                if (result.success) applied++;
            }
            
            if (applied > 0) {
                SharedUtils.showtip(`已调整 ${applied} 个武将等级`, 'success');
            }
        },
        
        // 步骤3: 应用鱼灵（优化版）
        async _stepApplyFish(targetHeroes, statusEl) {
            const hasFishData = targetHeroes.some(h => h.fishId || h.artifactId);
            if (!hasFishData) return;
            
            statusEl.textContent = '🔄 装备鱼灵...';
            let applied = 0;
            
            // 一次性获取数据
            let roleData = await this.fetchRoleData();
            
            // 构建映射
            const fishToArtifact = {};
            for (const [fishId, book] of Object.entries(roleData.artifactBooks)) {
                if (book.artifactId && book.artifactId !== -1) {
                    fishToArtifact[Number(fishId)] = book.artifactId;
                }
            }
            
            for (const targetHero of targetHeroes) {
                if (!targetHero.fishId && !targetHero.artifactId) continue;
                
                const artifactId = targetHero.artifactId || fishToArtifact[targetHero.fishId];
                if (!artifactId) continue;
                
                // 检查是否已经正确装备
                const hero = roleData.heroes[String(targetHero.heroId)];
                if (hero?.artifactId === artifactId) continue;
                
                const result = await this.retryStep(
                    `鱼灵武将${targetHero.heroId}`,
                    async () => {
                        const freshData = await this.fetchRoleData();
                        
                        // 检查当前持有者并卸载
                        for (const [hid, h] of Object.entries(freshData.heroes)) {
                            if (h.artifactId === artifactId && Number(hid) !== targetHero.heroId) {
                                await SharedUtils.sendCommand('artifact_unload', { heroId: Number(hid) });
                                break;
                            }
                        }
                        
                        // 装备到目标武将
                        await SharedUtils.sendCommand('artifact_load', {
                            heroId: targetHero.heroId,
                            itemId: artifactId,
                            pearlId: targetHero.pearlId || 0
                        });
                    },
                    async () => {
                        roleData = await this.fetchRoleData();
                        const h = roleData.heroes[String(targetHero.heroId)];
                        if (h?.artifactId === artifactId) return { success: true };
                        return { success: false, message: '鱼灵装备不匹配' };
                    },
                    3
                );
                
                if (result.success) applied++;
            }
            
            if (applied > 0) {
                SharedUtils.showtip(`已装备 ${applied} 个鱼灵`, 'success');
            }
        },
        
        // 步骤4: 应用鱼珠技能（优化版）
        async _stepApplyPearlSkills(targetHeroes, statusEl) {
            const hasSkillData = targetHeroes.some(h => h.skillId);
            if (!hasSkillData) return;
            
            statusEl.textContent = '🔄 切换鱼珠技能...';
            let applied = 0;
            
            // 一次性获取数据
            let roleData = await this.fetchRoleData();
            
            for (const targetHero of targetHeroes) {
                if (!targetHero.pearlId) continue;
                
                const pearlData = roleData.pearlMap[targetHero.pearlId];
                const currentSkillId = pearlData?.skillId || null;
                const targetSkillId = targetHero.skillId || null;
                
                // 已正确，跳过
                if (currentSkillId === targetSkillId) continue;
                
                const result = await this.retryStep(
                    `鱼珠技能武将${targetHero.heroId}`,
                    async () => {
                        const freshData = await this.fetchRoleData();
                        const freshPearl = freshData.pearlMap[targetHero.pearlId];
                        const currSkill = freshPearl?.skillId || null;
                        
                        // 无需技能
                        if (!targetSkillId) {
                            if (currSkill) {
                                await SharedUtils.sendCommand('pearl_unloadskill', { pearlId: targetHero.pearlId });
                            }
                            return { skipVerify: true };
                        }
                        
                        // 已正确
                        if (currSkill === targetSkillId) return { skipVerify: true };
                        
                        // 查找持有者
                        let holderPearlId = null;
                        for (const [pid, pdata] of Object.entries(freshData.pearlMap)) {
                            if (Number(pid) !== targetHero.pearlId && pdata?.skillId === targetSkillId) {
                                holderPearlId = Number(pid);
                                break;
                            }
                        }
                        
                        if (holderPearlId) {
                            await SharedUtils.sendCommand('pearl_exchangeskill', {
                                pearlId1: targetHero.pearlId,
                                pearlId2: holderPearlId
                            });
                        } else {
                            await SharedUtils.sendCommand('pearl_replaceskill', {
                                pearlId: targetHero.pearlId,
                                skillId: targetSkillId
                            });
                        }
                    },
                    async () => {
                        roleData = await this.fetchRoleData();
                        const freshPearl = roleData.pearlMap[targetHero.pearlId];
                        const currSkill = freshPearl?.skillId || null;
                        if (currSkill === targetSkillId) return { success: true };
                        return { success: false, message: `技能${currSkill}!=${targetSkillId}` };
                    },
                    3
                );
                
                if (result.success) applied++;
            }
            
            if (applied > 0) {
                SharedUtils.showtip(`已切换 ${applied} 个鱼珠技能`, 'success');
            }
        },
        
        // 步骤5: 应用玩具（优化版）
        async _stepApplyWeapon(targetWeaponId, statusEl) {
            if (targetWeaponId === undefined || targetWeaponId === null) return;
            
            // 先检查是否需要切换
            const teamData = await this.fetchTeamData();
            if (teamData.weaponId === targetWeaponId) return;
            
            statusEl.textContent = '🔄 切换玩具...';
            
            await this.retryStep(
                '切换玩具',
                async () => {
                    await SharedUtils.sendCommand('lordweapon_changedefaultweapon', { weaponId: targetWeaponId });
                },
                async () => {
                    const freshTeamData = await this.fetchTeamData();
                    if (freshTeamData.weaponId === targetWeaponId) return { success: true };
                    return { success: false, message: '玩具不匹配' };
                },
                2
            );
        },
        
        // 步骤6: 应用装备淬炼（优化版）
        async _stepApplyQuench(targetHeroes, statusEl) {
            const hasQuenchData = targetHeroes.some(h => h.equipCurQuench || h.equipment);
            if (!hasQuenchData) return;
            
            statusEl.textContent = '🔄 切换淬炼槽位...';
            let applied = 0;
            
            // 一次性获取数据
            let roleData = await this.fetchRoleData();
            
            for (const targetHero of targetHeroes) {
                if (!targetHero.equipment && !targetHero.equipCurQuench) continue;
                
                for (let partId = 1; partId <= 4; partId++) {
                    let targetQuenchId = null;
                    if (targetHero.equipCurQuench?.[partId] !== undefined) {
                        targetQuenchId = targetHero.equipCurQuench[partId];
                    } else if (targetHero.equipment?.[partId]?.curQuenchId !== undefined) {
                        targetQuenchId = targetHero.equipment[partId].curQuenchId;
                    }
                    if (targetQuenchId === null) continue;
                    
                    // 检查是否已正确
                    const equip = roleData.heroes[String(targetHero.heroId)]?.equipment?.[partId];
                    const currentQuenchId = equip?.curQuenchId || 0;
                    if (currentQuenchId === targetQuenchId) continue;
                    
                    const result = await this.retryStep(
                        `淬炼武将${targetHero.heroId}部位${partId}`,
                        async () => {
                            const freshData = await this.fetchRoleData();
                            const freshEquip = freshData.heroes[String(targetHero.heroId)]?.equipment?.[partId];
                            if (!freshEquip) return { skipVerify: true };
                            
                            const currId = freshEquip.curQuenchId || 0;
                            if (currId === targetQuenchId) return { skipVerify: true };
                            
                            const targetQuenches = targetQuenchId === 0 ? freshEquip.quenches : freshEquip.quenches2;
                            if (!targetQuenches || Object.keys(targetQuenches).length === 0) return { skipVerify: true };
                            
                            await SharedUtils.sendCommand('equipment_confirm', {
                                heroId: targetHero.heroId,
                                part: partId,
                                quenchId: targetQuenchId,
                                quenches: targetQuenches
                            });
                        },
                        async () => {
                            roleData = await this.fetchRoleData();
                            const freshEquip = roleData.heroes[String(targetHero.heroId)]?.equipment?.[partId];
                            const currId = freshEquip?.curQuenchId || 0;
                            if (currId === targetQuenchId) return { success: true };
                            return { success: false, message: '淬炼槽位不匹配' };
                        },
                        2
                    );
                    
                    if (result.success) applied++;
                }
            }
            
            if (applied > 0) {
                SharedUtils.showtip(`已切换 ${applied} 个淬炼槽位`, 'success');
            }
        },
        
        deleteLineup(idx) {
            this.savedLineups.splice(idx, 1);
            this.saveLineupsToStorage();
            this.renderSavedList();
            SharedUtils.showtip('阵容已删除', 'info');
        },
        
        getHeroName(heroId) {
            return this.heroDict[heroId]?.name || `武将${heroId}`;
        },
        
        getFishName(fishId) {
            return this.fishDict[fishId] || `鱼灵${fishId}`;
        },
        
        loadSavedLineups() {
            try {
                // 按 roleId 隔离存储
                const storageKey = this.currentRoleId ? `lineup_saved_${this.currentRoleId}` : 'lineup_saved';
                const data = localStorage.getItem(storageKey);
                this.savedLineups = data ? JSON.parse(data) : [];
                document.getElementById('lineup-count').textContent = this.savedLineups.length;
            } catch (e) {
                this.savedLineups = [];
            }
        },
        
        saveLineupsToStorage() {
            // 按 roleId 隔离存储
            const storageKey = this.currentRoleId ? `lineup_saved_${this.currentRoleId}` : 'lineup_saved';
            localStorage.setItem(storageKey, JSON.stringify(this.savedLineups));
            document.getElementById('lineup-count').textContent = this.savedLineups.length;
        },
        
        renderTeamButtons() {
            const container = document.getElementById('lineup-team-btns');
            if (!container) return;
            
            container.innerHTML = this.availableTeams.map(id => 
                `<button class="lineup-team-btn ${id === this.currentTeamId ? 'active' : ''}" data-team="${id}">${id}</button>`
            ).join('');
        },
        
        bindEvents() {
            // 刷新按钮
            document.getElementById('lineup-refresh')?.addEventListener('click', () => this.refreshTeamInfo());
            
            // 保存按钮
            document.getElementById('lineup-save')?.addEventListener('click', () => this.saveCurrentLineup());
            
            // 加载按钮
            document.getElementById('lineup-load')?.addEventListener('click', () => this.toggleSavedList());
            
            // 阵容槽位按钮
            document.getElementById('lineup-team-btns')?.addEventListener('click', (e) => {
                const btn = e.target.closest('.lineup-team-btn');
                if (btn) {
                    const teamId = parseInt(btn.dataset.team);
                    this.switchTeam(teamId);
                }
            });
            
            // 导出按钮
            document.getElementById('lineup-export')?.addEventListener('click', () => this.exportLineups());
            
            // 导入按钮
            document.getElementById('lineup-import')?.addEventListener('click', () => {
                document.getElementById('lineup-import-file')?.click();
            });
            
            // 导入文件选择
            document.getElementById('lineup-import-file')?.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    this.importLineups(file);
                    e.target.value = ''; // 清空以便重复选择同一文件
                }
            });
        },
        
        async refreshTeamInfo() {
            const statusEl = document.getElementById('lineup-status');
            statusEl.textContent = '🔄 加载中...';
            
            try {
                // 先获取一次阵容信息，确定可用的槽位
                let presetResult = await SharedUtils.sendCommand('presetteam_getinfo', {});
                
                // 尝试从不同位置获取数据（兼容游戏原始页面和桥接模式）
                let presetTeamInfo = presetResult?.presetTeamInfo || 
                                       presetResult?._rawData?.presetTeamInfo || 
                                       presetResult?.body?.presetTeamInfo || {};
                let presetInfo = presetTeamInfo?.presetTeamInfo || presetTeamInfo || {};
                let useTeamId = presetResult?.presetTeamInfo?.useTeamId || 
                                  presetResult?._rawData?.presetTeamInfo?.useTeamId || 1;
                
                // 获取可用的槽位列表
                const availableTeamIds = Object.keys(presetInfo)
                    .filter(k => /^\d+$/.test(k))
                    .map(Number)
                    .sort((a, b) => a - b);
                const availableIds = availableTeamIds.length > 0 ? availableTeamIds : [1, 2, 3, 4, 5, 6];
                
                // 关键：切换到另一个槽位再切换回来，触发服务器返回完整数据
                const targetTeamId = useTeamId;
                const currentIndex = availableIds.indexOf(targetTeamId);
                const otherTeamId = availableIds[currentIndex === 0 ? 1 : currentIndex - 1] || availableIds[0];
                
                if (otherTeamId !== targetTeamId && availableIds.length > 1) {
                    await SharedUtils.sendCommand('presetteam_saveteam', { teamId: otherTeamId });
                    await SharedUtils.delay(0.5);
                    await SharedUtils.sendCommand('presetteam_saveteam', { teamId: targetTeamId });
                    await SharedUtils.delay(0.5);
                }
                
                // 重新获取阵容信息
                presetResult = await SharedUtils.sendCommand('presetteam_getinfo', {});
                presetTeamInfo = presetResult?.presetTeamInfo || 
                                       presetResult?._rawData?.presetTeamInfo || 
                                       presetResult?.body?.presetTeamInfo || {};
                presetInfo = presetTeamInfo?.presetTeamInfo || presetTeamInfo || {};
                useTeamId = presetResult?.presetTeamInfo?.useTeamId || 
                                  presetResult?._rawData?.presetTeamInfo?.useTeamId || 1;
                
                this.currentTeamId = useTeamId;
                this.availableTeams = availableIds;
                
                // 获取角色信息
                const roleInfo = await SharedUtils.sendCommand('role_getroleinfo', {});
                // 尝试从不同位置获取角色数据
                const role = roleInfo?.role || roleInfo?._rawData?.role || roleInfo?.body?.role || roleInfo;
                
                // 检测角色切换，按角色隔离阵容数据
                const newRoleId = role?.roleId || role?.id || null;
                if (newRoleId && newRoleId !== this.currentRoleId) {
                    console.log(`[阵容助手] 角色切换: ${this.currentRoleId} -> ${newRoleId}`);
                    this.currentRoleId = newRoleId;
                    this.savedLineups = [];  // 清空当前阵容
                    this.loadSavedLineups();  // 加载新角色的阵容
                }
                
                this.roleHeroesData = role?.heroes || {};
                this.artifactBooks = role?.artifactBooks || {};  // 鱼灵数据
                // 尝试多种路径获取珍珠数据
                this.pearlMap = role?.pearlMap || roleInfo?.pearlMap || roleInfo?._rawData?.pearlMap || roleInfo?.body?.pearlMap || {};
                
                // 更新当前阵容
                const currentTeam = presetInfo[this.currentTeamId] || presetInfo[String(this.currentTeamId)];
                this.currentTeamInfo = currentTeam?.teamInfo || {};
                // 获取当前阵容的玩具ID
                this.currentWeaponId = currentTeam?.weapon?.weaponId || null;
                
                // 调试：输出获取到的数据
                console.log('[阵容助手] roleInfo:', roleInfo);
                console.log('[阵容助手] role:', role);
                console.log('[阵容助手] pearlMap:', this.pearlMap);
                console.log('[阵容助手] currentTeamInfo:', this.currentTeamInfo);
                console.log('[阵容助手] currentWeaponId:', this.currentWeaponId, this.weaponDict[this.currentWeaponId]);
                
                // 详细调试：输出每个武将在 presetTeamInfo 和 role.heroes 中的装备数据
                console.log('[阵容助手] === 装备数据对比调试 ===');
                for (let i = 0; i < 5; i++) {
                    const teamHero = this.currentTeamInfo?.[i];
                    if (teamHero?.heroId) {
                        const heroData = this.roleHeroesData[String(teamHero.heroId)] || {};
                        console.log(`[阵容助手] 位置${i} 武将${teamHero.heroId}:`);
                        console.log(`  - presetTeamInfo.teamInfo[${i}] 完整数据:`, JSON.stringify(teamHero, null, 2));
                        console.log(`  - presetTeamInfo.teamInfo[${i}].equip:`, teamHero.equip);
                        console.log(`  - presetTeamInfo.teamInfo[${i}].equipment:`, teamHero.equipment);
                        console.log(`  - role.heroes[${teamHero.heroId}].equipment:`, heroData.equipment);
                        console.log(`  - role.heroes[${teamHero.heroId}] 完整数据:`, JSON.stringify(heroData, (k, v) => typeof v === 'object' && v !== null ? v : v).substring(0, 500));
                    }
                }
                console.log('[阵容助手] === 装备数据对比调试结束 ===');
                
                this.renderTeamButtons();
                this.renderCurrentTeam();
                
                statusEl.textContent = '✅ 就绪';
                SharedUtils.showtip('阵容数据已刷新', 'success');
            } catch (e) {
                statusEl.textContent = '❌ 加载失败';
                SharedUtils.showtip('刷新失败: ' + e.message, 'error');
            }
        },
        
        renderCurrentTeam() {
            const container = document.getElementById('lineup-heroes');
            if (!container) return;
            
            // 格式化数值
            const formatNum = (num) => {
                if (!num) return '0';
                if (num >= 100000000) return (num / 100000000).toFixed(1) + '亿';
                if (num >= 10000) return (num / 10000).toFixed(1) + '万';
                return num.toString();
            };
            
            const heroes = [];
            for (let i = 0; i < 5; i++) {
                const hero = this.currentTeamInfo?.[i];
                if (hero?.heroId) {
                    const heroData = this.roleHeroesData[String(hero.heroId)] || {};
                    heroes.push({
                        position: i,
                        heroId: hero.heroId,
                        level: hero.level || heroData.level,
                        name: this.getHeroName(hero.heroId),
                        hp: heroData.hp || 0,
                        power: heroData.power || 0,
                        attack: heroData.attack || 0,
                        speed: heroData.speed || 0
                    });
                } else {
                    heroes.push({ position: i, heroId: null, empty: true });
                }
            }
            
            container.innerHTML = heroes.map(h => {
                if (h.empty) {
                    return `<div class="lineup-hero-card empty"><span class="lineup-hero-pos">${h.position + 1}</span><span style="font-size:10px;color:var(--text-secondary);">空位</span></div>`;
                }
                return `<div class="lineup-hero-card">
                    <span class="lineup-hero-pos">${h.position + 1}</span>
                    <div class="lineup-hero-avatar placeholder">${h.name.substring(0, 2)}</div>
                    <div class="lineup-hero-info">
                        <div style="display:flex;align-items:center;gap:4px;">
                            <span class="lineup-hero-name" style="font-weight:600;">${h.name}</span>
                            <span class="lineup-hero-level" style="color:var(--highlight);">${h.level ? 'Lv.' + h.level : ''}</span>
                        </div>
                        <div class="lineup-hero-stats">
                            <span class="stat-box stat-power">⚔️${formatNum(h.power)}</span>
                            <span class="stat-box stat-hp">❤️${formatNum(h.hp)}</span>
                        </div>
                        <div class="lineup-hero-stats">
                            <span class="stat-box stat-attack">🗡️${formatNum(h.attack)}</span>
                            <span class="stat-box stat-speed">⚡${h.speed}</span>
                        </div>
                    </div>
                </div>`;
            }).join('');
        },
        
        async switchTeam(teamId) {
            if (teamId === this.currentTeamId) return;
            
            const statusEl = document.getElementById('lineup-status');
            statusEl.textContent = '🔄 切换中...';
            
            try {
                await SharedUtils.sendCommand('presetteam_saveteam', { teamId: teamId });
                await SharedUtils.delay(0.3);
                
                this.currentTeamId = teamId;
                await this.refreshTeamInfo();
                
                SharedUtils.showtip(`已切换到阵容${teamId}`, 'success');
            } catch (e) {
                statusEl.textContent = '❌ 切换失败';
                SharedUtils.showtip('切换失败: ' + e.message, 'error');
            }
        },
        
        async saveCurrentLineup() {
            if (!this.currentTeamInfo || Object.keys(this.currentTeamInfo).length === 0) {
                SharedUtils.showtip('请先刷新数据', 'warning');
                return;
            }
            
            // 构建鱼灵ID到artifactId的映射
            const fishToArtifact = {};
            for (const [fishId, book] of Object.entries(this.artifactBooks)) {
                if (book.artifactId && book.artifactId !== -1) {
                    fishToArtifact[Number(fishId)] = book.artifactId;
                }
            }
            
            const heroes = [];
            for (let i = 0; i < 5; i++) {
                const hero = this.currentTeamInfo[i];
                if (hero?.heroId) {
                    const heroData = this.roleHeroesData[String(hero.heroId)] || {};
                    const artifactId = heroData?.artifactId || hero?.artifactId || null;
                    
                    // 通过artifactId找到对应的fishId
                    let fishId = null;
                    if (artifactId && artifactId !== -1) {
                        for (const [fid, aid] of Object.entries(fishToArtifact)) {
                            if (aid === artifactId) {
                                fishId = Number(fid);
                                break;
                            }
                        }
                    }
                    
                    // 获取珍珠信息
                    const pearlId = hero?.pearlId || null;
                    const pearlData = this.pearlMap[pearlId] || {};
                    const skillId = pearlData?.skillId || null;
                    const slotMap = pearlData?.slotMap || null;
                    
                    // 获取装备淬炼配置槽位信息 - 来自 presetTeamInfo.teamInfo[position].equipCurQuench
                    const equipCurQuench = hero?.equipCurQuench || null;
                    
                    // 获取完整装备淬炼数据 - 来自 role.heroes[heroId].equipment
                    const roleHeroEquipment = heroData?.equipment || null;
                    
                    // 调试输出
                    console.log(`[阵容助手] === 保存阵容 武将 ${hero.heroId} ===`);
                    console.log(`[阵容助手] presetTeamInfo.teamInfo[${i}] 完整数据:`, hero);
                    console.log(`[阵容助手] equipCurQuench (淬炼槽位):`, equipCurQuench);
                    console.log(`[阵容助手] role.heroes[${hero.heroId}].equipment:`, roleHeroEquipment);
                    
                    // 构建淬炼数据：包含槽位ID和完整淬炼属性
                    const quenchData = {};
                    if (roleHeroEquipment) {
                        for (let partId = 1; partId <= 4; partId++) {
                            const part = roleHeroEquipment[partId];
                            if (part) {
                                quenchData[partId] = {
                                    curQuenchId: part.curQuenchId || 0,  // 当前使用的槽位
                                    quenches: part.quenches || {},        // 槽位0的淬炼属性
                                    quenches2: part.quenches2 || null     // 槽位1的淬炼属性（如果有）
                                };
                            }
                        }
                    }
                    
                    console.log(`[阵容助手] 构建的淬炼数据:`, quenchData);
                    
                    heroes.push({
                        position: i,
                        heroId: hero.heroId,
                        level: hero.level,
                        name: this.getHeroName(hero.heroId),
                        // 关键：attachmentUid 必须从 presetTeamInfo.teamInfo[position] 获取
                        // 这是该阵容配置要求的装备配置ID，而不是武将当前实际的attachmentUid
                        attachmentUid: hero?.attachmentUid || null,  // 来自 presetTeamInfo.teamInfo[position]
                        artifactId: artifactId,      // 鱼灵装备ID
                        fishId: fishId,              // 鱼灵ID
                        pearlId: pearlId,            // 珍珠ID
                        skillId: skillId,            // 珍珠技能ID
                        slotMap: slotMap,            // 珍珠插槽信息
                        equipCurQuench: equipCurQuench,  // 淬炼配置槽位（来自 presetTeamInfo）
                        quenchData: quenchData,          // 完整淬炼数据（来自 role.heroes）
                        power: heroData?.power || null,
                        attack: heroData?.attack || null,
                        hp: heroData?.hp || null,
                        speed: heroData?.speed || null
                    });
                }
            }
            
            if (heroes.length === 0) {
                SharedUtils.showtip('当前阵容为空', 'warning');
                return;
            }
            
            // 获取当前科技数据
            const roleInfo = await SharedUtils.sendCommand('role_getroleinfo', {});
            const role = roleInfo?.role || roleInfo?._rawData?.role || roleInfo?.body?.role || roleInfo;
            const legionResearch = role?.legionResearch || {};
            
            const lineup = {
                id: Date.now().toString(36) + Math.random().toString(36).substr(2, 9),
                name: `阵容${this.currentTeamId} - ${new Date().toLocaleTimeString()}`,
                teamId: this.currentTeamId,
                heroes: heroes,
                weaponId: this.currentWeaponId,  // 玩具ID
                legionResearch: legionResearch,  // 科技数据
                savedAt: Date.now()
            };
            
            this.savedLineups.unshift(lineup);
            this.saveLineupsToStorage();
            this.renderSavedList();
            
            const weaponName = this.currentWeaponId ? this.weaponDict[this.currentWeaponId] : '无';
            SharedUtils.showtip(`阵容已保存 (${heroes.length}个武将, 玩具: ${weaponName})`, 'success');
        },
        
        toggleSavedList() {
            const listEl = document.getElementById('lineup-saved-list');
            if (!listEl) return;
            
            if (listEl.style.display === 'none' || !listEl.style.display) {
                this.renderSavedList();
                listEl.style.display = 'block';
            } else {
                listEl.style.display = 'none';
            }
        },
        
        renderSavedList() {
            const container = document.getElementById('lineup-saved-items');
            if (!container) return;
            
            if (this.savedLineups.length === 0) {
                container.innerHTML = '<div style="font-size:11px;color:var(--text-secondary);padding:8px;">暂无保存的阵容</div>';
                return;
            }
            
            container.innerHTML = this.savedLineups.map((lineup, idx) => {
                const weaponName = lineup.weaponId ? this.weaponDict[lineup.weaponId] : '无玩具';
                
                // 按武将显示鱼灵信息
                let heroDetails = '';
                if (lineup.heroes && lineup.heroes.length > 0) {
                    const detailItems = lineup.heroes.map(hero => {
                        const heroName = this.getHeroName(hero.heroId);
                        const fishName = hero.fishId ? this.getFishName(hero.fishId) : '无鱼灵';
                        return `${heroName}(${fishName})`;
                    });
                    heroDetails = detailItems.join(' | ');
                }
                
                return `
                <div class="lineup-saved-item">
                    <div style="flex: 1; min-width: 0;">
                        <div class="lineup-saved-name">${lineup.name}</div>
                        <div class="lineup-saved-time">${new Date(lineup.savedAt).toLocaleString()} | 槽位${lineup.teamId} | ${weaponName}</div>
                        <div class="lineup-saved-info" style="font-size:10px; color: var(--text-secondary); margin-top: 4px; word-break: break-all;">
                            ${heroDetails}
                        </div>
                    </div>
                    <div class="lineup-saved-actions" style="flex-shrink: 0;">
                        <button class="task-btn" data-action="rename" data-idx="${idx}">重命名</button>
                        <button class="task-btn" data-action="apply" data-idx="${idx}">应用</button>
                        <button class="task-btn" data-action="delete" data-idx="${idx}" style="color:var(--error);">删除</button>
                    </div>
                </div>`;
            }).join('');
            
            // 绑定按钮事件
            container.querySelectorAll('button').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const action = btn.dataset.action;
                    const idx = parseInt(btn.dataset.idx);
                    if (action === 'apply') {
                        this.applyLineup(idx);
                    } else if (action === 'delete') {
                        this.deleteLineup(idx);
                    } else if (action === 'rename') {
                        this.renameLineup(idx);
                    }
                });
            });
        },
        
        renameLineup(idx) {
            const lineup = this.savedLineups[idx];
            if (!lineup) return;
            
            // 创建自定义弹窗
            const overlay = document.createElement('div');
            overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center;';
            
            const dialog = document.createElement('div');
            dialog.style.cssText = 'background:var(--panel-bg-solid);border-radius:12px;padding:16px;min-width:280px;box-shadow:var(--shadow-lg);border:1px solid var(--glass-border);';
            dialog.innerHTML = `
                <div style="font-size:14px;font-weight:600;color:var(--text-primary);margin-bottom:12px;">重命名阵容</div>
                <input type="text" id="lineup-rename-input" value="${lineup.name}" style="width:100%;padding:8px 12px;border:1px solid var(--item-border);border-radius:6px;font-size:12px;box-sizing:border-box;outline:none;">
                <div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end;">
                    <button id="lineup-rename-cancel" style="padding:6px 16px;font-size:12px;border:1px solid var(--item-border);border-radius:6px;background:transparent;color:var(--text-secondary);cursor:pointer;">取消</button>
                    <button id="lineup-rename-confirm" style="padding:6px 16px;font-size:12px;border:none;border-radius:6px;background:var(--accent-gradient);color:#fff;cursor:pointer;">确定</button>
                </div>
            `;
            
            overlay.appendChild(dialog);
            document.body.appendChild(overlay);
            
            const input = dialog.querySelector('#lineup-rename-input');
            const cancelBtn = dialog.querySelector('#lineup-rename-cancel');
            const confirmBtn = dialog.querySelector('#lineup-rename-confirm');
            
            input.focus();
            input.select();
            
            const closeDialog = () => {
                document.body.removeChild(overlay);
            };
            
            const doRename = () => {
                const newName = input.value.trim();
                if (newName) {
                    lineup.name = newName;
                    this.saveLineupsToStorage();
                    this.renderSavedList();
                    SharedUtils.showtip('阵容已重命名', 'success');
                }
                closeDialog();
            };
            
            cancelBtn.onclick = closeDialog;
            confirmBtn.onclick = doRename;
            
            // 回车确认
            input.onkeydown = (e) => {
                if (e.key === 'Enter') {
                    doRename();
                } else if (e.key === 'Escape') {
                    closeDialog();
                }
            };
            
            // 点击遮罩关闭
            overlay.onclick = (e) => {
                if (e.target === overlay) {
                    closeDialog();
                }
            };
        },
        
        // 导出阵容到JSON文件
        async exportLineups() {
            if (this.savedLineups.length === 0) {
                SharedUtils.showtip('没有可导出的阵容', 'warning');
                return;
            }
            
            try {
                // 获取角色ID
                const roleInfo = await SharedUtils.sendCommand('role_getroleinfo', {});
                const role = roleInfo?.role || roleInfo?._rawData?.role || roleInfo?.body?.role || roleInfo;
                const roleId = role?.roleId || role?.id || 'unknown';
                
                const exportData = {
                    roleId: roleId,
                    exportTime: Date.now(),
                    lineups: this.savedLineups
                };
                
                const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                const dateStr = new Date().toLocaleDateString().replace(/\//g, '-');
                a.download = `阵容配置_${roleId}_${dateStr}.json`;
                a.click();
                URL.revokeObjectURL(url);
                
                SharedUtils.showtip(`已导出 ${this.savedLineups.length} 个阵容`, 'success');
            } catch (e) {
                SharedUtils.showtip('导出失败: ' + e.message, 'error');
            }
        },
        
        // 从JSON文件导入阵容
        async importLineups(file) {
            try {
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        const importData = JSON.parse(e.target.result);
                        
                        if (!importData.lineups || !Array.isArray(importData.lineups)) {
                            SharedUtils.showtip('无效的阵容文件格式', 'error');
                            return;
                        }
                        
                        // 获取当前角色ID
                        const roleInfo = await SharedUtils.sendCommand('role_getroleinfo', {});
                        const role = roleInfo?.role || roleInfo?._rawData?.role || roleInfo?.body?.roleInfo;
                        const currentRoleId = role?.roleId || role?.id;
                        
                        const processImport = (lineupsToImport) => {
                            const existingIds = new Set(this.savedLineups.map(l => l.id));
                            const newLineups = [];
                            const duplicateLineups = [];
                            
                            for (const lineup of lineupsToImport) {
                                if (lineup.id && existingIds.has(lineup.id)) {
                                    duplicateLineups.push(lineup);
                                } else {
                                    newLineups.push({
                                        ...lineup,
                                        id: lineup.id || Date.now().toString(36) + Math.random().toString(36).substr(2, 9),
                                        savedAt: lineup.savedAt || Date.now(),
                                        applying: false
                                    });
                                }
                            }
                            
                            // 处理重复阵容：直接覆盖
                            for (const dupLineup of duplicateLineups) {
                                const index = this.savedLineups.findIndex(l => l.id === dupLineup.id);
                                if (index !== -1) {
                                    this.savedLineups[index] = {
                                        ...dupLineup,
                                        savedAt: dupLineup.savedAt || Date.now(),
                                        applying: false
                                    };
                                }
                            }
                            
                            this.savedLineups = [...this.savedLineups, ...newLineups];
                            this.saveLineupsToStorage();
                            this.renderSavedList();
                            
                            const totalCount = newLineups.length + duplicateLineups.length;
                            if (duplicateLineups.length > 0) {
                                SharedUtils.showtip(`已导入 ${totalCount} 个阵容 (${duplicateLineups.length} 个已覆盖)`, 'success');
                            } else {
                                SharedUtils.showtip(`已导入 ${totalCount} 个阵容`, 'success');
                            }
                        };
                        
                        // 检查角色ID是否匹配
                        if (importData.roleId && currentRoleId && importData.roleId !== currentRoleId) {
                            if (confirm(`该阵容文件来自其他角色(${importData.roleId})，是否继续导入？`)) {
                                processImport(importData.lineups);
                            }
                        } else {
                            processImport(importData.lineups);
                        }
                    } catch (parseError) {
                        SharedUtils.showtip('解析文件失败，请检查文件格式', 'error');
                    }
                };
                reader.readAsText(file);
            } catch (e) {
                SharedUtils.showtip('导入失败: ' + e.message, 'error');
            }
        }
    };
    
    // 初始化宝库助战模块、胜率测试模块、盐场战报模块和阵容助手模块
    setTimeout(() => {
        TreasureAssistModule.init();
        PvPWinrateModule.init();
        SaltFieldModule.init();
        LineupModule.init();
    }, 1000);

    console.log(`👑 喵霸之王 (v${SCRIPT_VERSION}) 加载完成！`);
})();