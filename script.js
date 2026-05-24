// ===============================
// 基本資料
// ===============================
let profile = {
    name: "",
    gender: "",
    age: "",
    identity: ""
};

let records = JSON.parse(localStorage.getItem("socialTrainingRecords") || "[]");
let currentScenarioId = "";
let currentScenarioName = "";
let conversationChoices = [];

// LM Studio 設定
// 如果你的 LM Studio 模型 ID 不同，改這一行即可
const LM_STUDIO_URL = "http://localhost:1234/v1/chat/completions";
const LM_STUDIO_MODEL = "qwen/qwen3-vl-4b";

// ===============================
// 初始化
// ===============================
window.addEventListener("DOMContentLoaded", function () {
    console.log("script.js 已成功載入");

    loadProfile();
    updateHomeData();

    setTimeout(function () {
        showScreen("homeScreen");
    }, 2800);
});

// ===============================
// 頁面切換
// ===============================
function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach(function (screen) {
        screen.classList.remove("active");
    });

    const target = document.getElementById(screenId);

    if (target) {
        target.classList.add("active");
    } else {
        console.error("找不到畫面：", screenId);
    }
}

function goHome() {
    updateHomeData();
    showScreen("homeScreen");
}

function goSchool() {
    showScreen("schoolScreen");
}

function openData() {
    renderHistory();
    showScreen("dataScreen");
}

// ===============================
// 使用者資料
// ===============================
function saveProfile() {
    profile = {
        name: document.getElementById("nameInput").value.trim(),
        gender: document.getElementById("genderInput").value.trim(),
        age: document.getElementById("ageInput").value.trim(),
        identity: document.getElementById("identityInput").value.trim()
    };

    localStorage.setItem("socialTrainingProfile", JSON.stringify(profile));
    updateHomeData();

    alert("資料已儲存！");
}

function loadProfile() {
    const saved = localStorage.getItem("socialTrainingProfile");

    if (saved) {
        profile = JSON.parse(saved);
    }

    document.getElementById("nameInput").value = profile.name || "";
    document.getElementById("genderInput").value = profile.gender || "";
    document.getElementById("ageInput").value = profile.age || "";
    document.getElementById("identityInput").value = profile.identity || "";
}

function updateHomeData() {
    records = JSON.parse(localStorage.getItem("socialTrainingRecords") || "[]");

    document.getElementById("displayName").textContent = profile.name || "未設定";
    document.getElementById("completeCount").textContent = records.length;
}

function getUserName() {
    return profile.name && profile.name.trim() !== "" ? profile.name : "你的名字";
}

function replaceUserName(text) {
    return text
        .replaceAll("[你的名字]", getUserName())
        .replaceAll("XXX", getUserName());
}

// ===============================
// 劇本資料
// ===============================
const scenarios = {
    familyDinner: {
        name: "家聚",
        role: "AI 角色：學長 / 學姊，語氣自然、親切，正在家聚現場與你聊天。",
        background:
            "情境背景：你第一次參加系上的家聚，提早到了餐廳。現場還有一些人陸續抵達，你正在想要怎麼自然地加入對話，這時一位學長 / 學姊注意到你。",
        start: {
            ai: "學妹 / 弟，你怎麼這麼早到？",
            options: [
                {
                    label: "回覆 1（校園出發，找共同話題）",
                    text: "哈哈沒有啦，剛剛 XX 課堂比較早下課，想說第一次家聚不可以遲到，所以特地提早出門的，結果一不小心就太早到了，但也沒關係，我怕晚點人一多我太晚到會有點不好意思。",
                    next: "fd_1"
                },
                {
                    label: "回覆 2（交通工具）",
                    text: "剛剛下課剛好看到有腳踏車，就馬上騎過來了，因為我怕遲到，結果剛剛公館居然沒有地方停！",
                    next: "fd_2"
                },
                {
                    label: "回覆 3（對附近不熟悉，發展話題）",
                    text: "沒有啦，因為對這附近還不熟，怕過來之後要找一下路，想說早一點出發比較好，這樣才不會太趕，結果地圖帶我走得超遠，差點以為要遲到了。學長 / 姊對這附近熟悉嗎？",
                    next: "fd_3"
                }
            ]
        },
        nodes: {
            fd_1: {
                ai: "欸？沒關係啦遲到沒什麼，你看還那麼多人沒有到。啊你說的是什麼課啊？",
                options: [
                    {
                        label: "回覆 A（分享開學課程）",
                        text: "就是那個什麼課，學長 / 姊也有修嗎？可以跟我說一下課上起來怎麼樣嗎？",
                        next: "fd_course"
                    },
                    {
                        label: "回覆 B（自身習慣 + 課程提問）",
                        text: "沒關係，是我自己習慣提早出門，而且也可以先來附近看看。然後那個課是 XX，學長 / 姊有什麼心得可以跟我說的嗎？",
                        next: "fd_course"
                    }
                ]
            },
            fd_2: {
                ai: "欸！真的！晚餐時間很常沒有位置！所以我後來都搭公車哇哈哈。",
                options: [
                    {
                        label: "回覆 A（尋求協助）",
                        text: "真的嗎？我以為只有今天被我剛好碰到耶？看來以後可能會常搭公車了哈哈，好方便的樣子。那公車班次多不多啊？會很難等嗎？",
                        next: "fd_bus"
                    },
                    {
                        label: "回覆 B（詢問）",
                        text: "搭公車嗎？居然可以搭公車來這裡嗎？學長 / 姊方便跟我說一下是搭哪一班車嗎？",
                        next: "fd_bus"
                    },
                    {
                        label: "回覆 C（自身習慣）",
                        text: "但是騎腳踏車對身體很好耶！我本來想說上大學騎腳踏車的時間會變多，結果車難搶也難停⋯⋯只有這個時間位置比較少嗎？我以為公館那一整排的腳踏車很夠用的耶！",
                        next: "fd_bike"
                    }
                ]
            },
            fd_3: {
                ai: "咦？還沒有來公館逛過嗎？其實這裡也沒什麼好逛的，之後都不會待在這裡玩的。",
                options: [
                    {
                        label: "回覆 A（提出疑問）",
                        text: "不會在這裡嗎？但是這裡不是離學校最近嗎？那還可以去哪啊？",
                        next: "fd_gongguan"
                    },
                    {
                        label: "回覆 B（聊公館）",
                        text: "對啊，最近還沒什麼時間來公館走走，有什麼推薦的店嗎？",
                        next: "fd_gongguan"
                    },
                    {
                        label: "回覆 C（好奇原因 + 校園延伸）",
                        text: "不會在這裡嗎？？是有其他更好逛的地方嗎？我原本以為大學四年可以把這裡摸透耶！那你們下課後都會去哪裡呀？看看有沒有我可以參考的地方。",
                        next: "fd_gongguan"
                    }
                ]
            },
            fd_course: {
                ai: "課蠻不錯的，超涼，老師人也很好。",
                options: [
                    {
                        label: "回覆 A（追問更多細節 + 擔憂）",
                        text: "真的嗎？那報告跟作業會很多嗎？分組報告會不會找不到人啊⋯",
                        end: true
                    },
                    {
                        label: "回覆 B（表達想法）",
                        text: "所以學長 / 姊很推薦囉？那給分怎麼樣啊？感覺上大學之後大家都好卷，我好怕成績不好。",
                        end: true
                    },
                    {
                        label: "回覆 C（問其他課）",
                        text: "那就好，那還有其他的課推薦的嗎？總覺得期中期末週我會累死⋯",
                        end: true
                    }
                ]
            },
            fd_bus: {
                ai: "其實公車選擇蠻多的，也不算難等，要看時段吧。有些時間車會很多，但有時候要等超久，大概有 XX、XX、XX 這些車可以搭。",
                options: [
                    {
                        label: "回覆 A（追問細節）",
                        text: "那感覺是要看運氣耶？雖然車聽起來很多班的樣子，那公車跟腳踏車哪個會比較推薦啊？",
                        end: true
                    },
                    {
                        label: "回覆 B（表達驚訝 + 詢問疑惑點）",
                        text: "哇這麼多居然都記得起來嗎？那有沒有什麼 app 可以拿來看這些時刻表啊？不然我總覺得我記不起來這麼多公車班次。",
                        end: true
                    }
                ]
            },
            fd_bike: {
                ai: "沒有哦，看起來很多對吧？我當初也是這麼以為的，但是上學時間那裡大部分時間都沒有車，我也只有晚餐時間會來這裡，超難停車的⋯",
                options: [
                    {
                        label: "回覆 A（表達驚訝）",
                        text: "啊我知道！所以每次我從公館要去學校都要搭公車，都沒有辦法騎車，然後那個公車還要等超級久⋯⋯然後晚餐時間都要排很久才有位子，不過我後來發現騎進去台大或者是騎到對面的話有的時候會有位子！不然懶得騎這麼遠的話就要一直等🥹噢對！騎到那邊的話那邊另一帶有很多吃的！不曉得學長 / 姊有沒有去過？",
                        end: true
                    },
                    {
                        label: "回覆 B（表達疑惑 + 擔憂）",
                        text: "但是那裡我記得不是腳踏車數最多的地方了嗎？我以為完全夠用的，那學長 / 姊有遇過沒有公車也沒有腳踏車的情況嗎？這樣要怎麼辦？我記得從公館走來學校要走超久的，要是下雨就更完蛋了！",
                        end: true
                    }
                ]
            },
            fd_gongguan: {
                ai: "不會耶，這裡沒有到很多東西，其實大一就會差不多都逛完了，後面再來這裡人太多了，吃飯都要排隊，但確實有幾家好吃的，比如 XXXX、XXXXX、XXXXXX 跟 XXXX 都還不錯。下課後我們都直接去休息或去信義區之類的走走了。",
                options: [
                    {
                        label: "回覆 A（表達心情）",
                        text: "謝謝學長 / 姊！看來之後可以找時間去把這幾家吃吃看，原來公館商圈其實可以逛的地方不多嗎？我還想說沒事都可以來這裡逛，雖然也有可能下課就累到回去休息了哈哈。",
                        end: true
                    },
                    {
                        label: "回覆 B（疑惑跟追問）",
                        text: "聽起來餐廳也蠻多的耶！但排隊要很久嗎？感覺如果很快的話其實等一下也沒關係。但是要怎麼去信義區呀？捷運的話要換線不是要很久嗎？",
                        end: true
                    }
                ]
            }
        }
    },

    welcome: {
        name: "迎新晚會",
        role: "AI 角色：同屆新生，語氣友善、自然，也正在嘗試認識新朋友。",
        background:
            "情境背景：你參加迎新晚會，現場有很多新生，大家都還不太熟。活動即將分組，你想試著主動找人一起，但又擔心開口會尷尬。",
        start: {
            ai: "你看到一位看起來也是單獨參加的新生，現在可以嘗試開啟話題。",
            options: [
                {
                    label: "開頭 1（興趣愛好作為橋樑）",
                    text: "嗨～我是 [你的名字]，自我介紹你還記得我嗎？我還記得你說的什麼什麼哦！那個我也超喜歡的！我們等一下的分組要不要一起呀？我們可以繼續聊那個！",
                    next: "we_greeting"
                },
                {
                    label: "開頭 2（以第一印象 + 對方興趣作為開頭）",
                    text: "嗨～昨天看你一直在做 XX，那是在做什麼啊？感覺很有趣的樣子！我們等一下的分組要不要一起？這樣你可以邊討論邊跟我分享！",
                    next: "we_greeting"
                },
                {
                    label: "開頭 3（直接詢問 + 心情表達）",
                    text: "嗨，那個，我是 [你的名字]，等一下要分組，我誰都不認識，你也是一個人嗎？如果是的話等一下要不要跟我一組？這樣比較不會尷尬。",
                    next: "we_greeting"
                }
            ]
        },
        nodes: {
            we_greeting: {
                ai: "哈囉，很高興認識你。",
                options: [
                    {
                        label: "回覆 1（分享當下感受，降低壓力）",
                        text: "哈囉！我也很開心認識你！其實我有點緊張，因為第一次來這個學校，你好像也是一個人耶。你之前有來過校園嗎？",
                        next: "we_lost"
                    },
                    {
                        label: "回覆 2（從共同經驗出發，輕鬆提問）",
                        text: "嗨！謝謝你主動跟我打招呼～我剛才還在想新生訓練會不會很尷尬。對了，你覺得剛剛校長致詞是不是有點長？我有點恍神了哈哈。",
                        next: "we_principal"
                    },
                    {
                        label: "回覆 3（用具體小事開啟話題，避免空洞）",
                        text: "哈囉，很高興認識你！我叫 [你的名字]，你呢？我今天早上還找錯教室，差點跑到體育館去⋯⋯你剛剛有順利找到這裡嗎？還是也迷路了一下？",
                        next: "we_lost"
                    }
                ]
            },
            we_lost: {
                ai: "我是第一次來的，剛剛還差點迷路呢。",
                options: [
                    {
                        label: "回覆 A（共鳴 + 分享類似經驗）",
                        text: "真的嗎？我其實也是第一次來，剛才還一直在看手機地圖，結果發現學校好多棟長得好像⋯⋯你剛剛是在哪一區迷路的啊？說不定我們同病相憐哈哈。",
                        next: "we_map"
                    },
                    {
                        label: "回覆 B（轉換成輕鬆提問 + 延伸話題）",
                        text: "原來不只我一個人這樣！那你後來是怎麼找到這裡的？我是剛好遇到一個學長帶路，不然可能還在操場繞圈圈⋯⋯你有遇到其他人幫忙嗎？",
                        next: "we_crowd"
                    },
                    {
                        label: "回覆 C（自嘲 + 邀請後續行動）",
                        text: "天啊，那我們等一下新生訓練結束後，說不定可以一起找教室？互相提醒才不會又走丟⋯⋯你下一堂課在哪棟啊？",
                        next: "we_code"
                    }
                ]
            },
            we_principal: {
                ai: "我以前高中校長的致詞也很冗長，超無聊的。",
                options: [
                    {
                        label: "回覆 A（共鳴 + 具體對比提問）",
                        text: "哈哈果然大家都遇過這種校長！那你們高中校長大概都講多久啊？剛剛那位大概講了 20 分鐘，我聽到後來都在數天花板有幾盞燈⋯⋯",
                        next: "we_daze"
                    },
                    {
                        label: "回覆 B（幽默延伸 + 分享自身反應）",
                        text: "真的假的，你高中校長也是這種風格喔？我高中校長更誇張，有一次還講到一半自己笑起來，全場沒人知道在笑什麼⋯⋯你當時同學們都會偷偷做什麼打發時間啊？",
                        next: "we_daze"
                    },
                    {
                        label: "回覆 C（輕鬆轉場 + 邀請交換經驗）",
                        text: "看來大家的校長都一樣，你有聽到任何一句你覺得還算有用的話嗎？我只記得「歡迎大家」四個字⋯⋯你記得哪些？",
                        next: "we_daze"
                    }
                ]
            },
            we_map: {
                ai: "我甚至不知道我在哪裡，跟著地圖亂走的。",
                options: [
                    {
                        label: "回覆 1（先同理再提議，語氣輕鬆）",
                        text: "哈哈哈我也是！看來我們兩個方向感很值得信賴😂 那既然這樣，之後課堂如果要分組，要不要我們兩個一組？一起找教室比較不孤單～你覺得呢？",
                        end: true
                    },
                    {
                        label: "回覆 2（用幽默化解不安，附帶選擇權）",
                        text: "真的～對了！我覺得跟你聊天很開心，開學後如果有分組作業，要不要考慮一起？當然如果你已經有認識的人也沒關係，我只是覺得我們頻率還滿合的。",
                        end: true
                    },
                    {
                        label: "回覆 3（具體化未來情境，降低尷尬）",
                        text: "對啊，地圖真的不太可靠⋯⋯話說回來，我剛剛看到課表有些課好像要分組討論，像星期一那堂國文課。我目前還沒認識什麼人，如果你也還沒找到組員的話，要不要我們先湊一組？這樣至少不會被剩下～",
                        end: true
                    }
                ]
            },
            we_crowd: {
                ai: "我完全是跟著人潮走，根本不敢跟別人問路。",
                options: [
                    {
                        label: "回覆 1（先深度同理，再用「我們一起」包裝邀請）",
                        text: "天啊，我也是！！我超怕問路，每次都要在旁邊繞很久才敢開口⋯⋯還好現在我們互相認識了，以後如果迷路或不敢問人，至少可以一起想辦法，或是我幫你問、你幫我問？那課堂分組要不要也一起？我覺得跟你一組我會比較安心。",
                        end: true
                    },
                    {
                        label: "回覆 2（先承接情緒，再給對方選擇權，溫柔堅定）",
                        text: "我完全懂你的感覺⋯⋯其實我也一樣，剛才是一直低頭滑手機假裝在回訊息。不過跟你講話之後反而沒那麼緊張了。如果你還沒找到分組夥伴，要不要我們兩個一組？當然如果你覺得還不確定也沒關係，我只是覺得我們好像滿像的，可能合作起來會比較舒服。",
                        end: true
                    }
                ]
            },
            we_code: {
                ai: "我已經查好課表了，但我對那在哪裡沒有頭緒，為什麼學校要用代號來代指教學樓啊。",
                options: [
                    {
                        label: "回覆 1（先共鳴抱怨，再提出「一起解謎」的分組邀請）",
                        text: "真的！！我超問號，什麼 MB、TR、IB⋯⋯地圖上還寫縮寫，根本在玩解謎遊戲😂 對了！要不要課堂分組的時候湊一隊？至少可以一起解碼教學樓代號，找不到教室的時候還有人可以一起崩潰——你覺得呢？",
                        end: true
                    },
                    {
                        label: "回覆 2（幽默轉化困境 + 具體行動提議）",
                        text: "對吧！我也是查了課表但完全看不懂，根本像在讀暗號。我覺得學校可能在訓練我們成為解碼專家⋯⋯話說回來，開學後如果有分組作業，要不要我們兩個一組？至少可以一起研究教室在哪，總比一個人站在校園中間迷茫好哈哈。",
                        end: true
                    },
                    {
                        label: "回覆 3（先解決問題再邀請，降低不確定感）",
                        text: "我也超困擾！我後來有稍微問到一個學長，他說 TR 是進校門後最左邊的、IB 則是最右邊那棟⋯⋯如果你需要的話，我可以把我查到的整理給你。對了，既然我們都還在摸索，課堂分組要不要乾脆一起？這樣有問題至少可以互相問，不用一直去問路人。",
                        end: true
                    }
                ]
            },
            we_daze: {
                ai: "我都在發呆⋯",
                options: [
                    {
                        label: "回覆 1（先共鳴再具體提議，語氣溫暖）",
                        text: "我也差不多，後來直接放空到結束⋯⋯不過說真的，跟你聊天下來覺得還滿輕鬆的。如果你還沒有找分組夥伴，要不要我們兩個一起？這樣分組討論的時候至少不會太緊張，還可以互相提醒要認真上課哈哈。",
                        end: true
                    },
                    {
                        label: "回覆 2（接住情緒 + 溫柔提議）",
                        text: "其實發呆很正常啦，我也差不多。不過跟你聊天感覺滿自然的，不會有壓力。如果你還沒找到分組的人，要不要考慮我們兩個一組？這樣以後上課緊張，至少旁邊是認識的人，會比較安心～",
                        end: true
                    }
                ]
            }
        }
    }
};

// ===============================
// 開始情境
// ===============================
function startScenario(scenarioId) {
    currentScenarioId = scenarioId;
    currentScenarioName = scenarios[scenarioId].name;
    conversationChoices = [];

    const scenario = scenarios[scenarioId];

    document.getElementById("dialogueTitle").textContent = scenario.name;
    document.getElementById("dialogueRole").textContent = scenario.role;
    document.getElementById("scenarioText").textContent = scenario.background;

    document.getElementById("chatBox").innerHTML = "";
    document.getElementById("optionBox").innerHTML = "";

    showScreen("dialogueScreen");

    setTimeout(function () {
        addAIMessage(scenario.start.ai, function () {
            showOptions(scenario.start.options);
        });
    }, 500);
}

function restartCurrentScenario() {
    if (currentScenarioId) {
        startScenario(currentScenarioId);
    } else {
        goSchool();
    }
}

// ===============================
// 對話功能
// ===============================
function addAIMessage(text, callback) {
    const chatBox = document.getElementById("chatBox");

    const msg = document.createElement("div");
    msg.className = "message ai-message";
    chatBox.appendChild(msg);

    const finalText = replaceUserName(text);
    let index = 0;

    const timer = setInterval(function () {
        msg.textContent += finalText[index];
        index++;
        chatBox.scrollTop = chatBox.scrollHeight;

        if (index >= finalText.length) {
            clearInterval(timer);

            if (callback) {
                setTimeout(callback, 350);
            }
        }
    }, 22);
}

function addUserMessage(text) {
    const chatBox = document.getElementById("chatBox");

    const msg = document.createElement("div");
    msg.className = "message user-message";
    msg.textContent = replaceUserName(text);

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function showOptions(options) {
    const optionBox = document.getElementById("optionBox");
    optionBox.innerHTML = "";

    options.forEach(function (option) {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.innerHTML = "<strong>" + option.label + "</strong><br>" + replaceUserName(option.text);

        btn.onclick = function () {
            handleOption(option);
        };

        optionBox.appendChild(btn);
    });
}

function handleOption(option) {
    const selectedText = replaceUserName(option.text);

    addUserMessage(selectedText);

    conversationChoices.push({
        label: option.label,
        text: selectedText
    });

    document.getElementById("optionBox").innerHTML = "";

    if (option.end) {
        setTimeout(function () {
            addAIMessage("本次對話已結束", function () {
                setTimeout(goResult, 900);
            });
        }, 500);
        return;
    }

    const scenario = scenarios[currentScenarioId];
    const nextNode = scenario.nodes[option.next];

    if (!nextNode) {
        console.error("找不到下一個節點：", option.next);
        goResult();
        return;
    }

    setTimeout(function () {
        addAIMessage(nextNode.ai, function () {
            showOptions(nextNode.options);
        });
    }, 500);
}

// ===============================
// 結算
// ===============================
function goResult() {
    showScreen("resultScreen");

    document.getElementById("resultSceneName").textContent = currentScenarioName;

    const choiceList = document.getElementById("choiceList");
    choiceList.innerHTML = "";

    conversationChoices.forEach(function (choice) {
        const li = document.createElement("li");
        li.innerHTML = "<strong>" + choice.label + "</strong><br>" + choice.text;
        choiceList.appendChild(li);
    });

    document.getElementById("feedbackText").textContent = "正在連接 LM Studio 並生成 AI 回饋中...";

    generateFeedbackWithLMStudio();
}

// ===============================
// LM Studio 回饋
// ===============================
async function generateFeedbackWithLMStudio() {
    const feedbackElement = document.getElementById("feedbackText");

    const choiceText = conversationChoices.map(function (choice) {
        return choice.label + "：" + choice.text;
    }).join("\n\n");

    const prompt =
        "你是一位溫和、鼓勵型的社交訓練教練。\n" +
        "請根據使用者在社交模擬情境中的選擇，產生繁體中文回饋。\n\n" +
        "請不要使用計分制。\n" +
        "請不要批評使用者。\n" +
        "請用具體、溫和、鼓勵、適合學生專題展示的語氣。\n\n" +
        "使用者姓名：" + getUserName() + "\n" +
        "情境名稱：" + currentScenarioName + "\n\n" +
        "使用者對話選擇：\n" + choiceText + "\n\n" +
        "請用以下格式回答：\n" +
        "1. 整體表現\n" +
        "2. 做得好的地方\n" +
        "3. 可以更自然的地方\n" +
        "4. 下次可以嘗試的說法\n" +
        "5. 給使用者的一句鼓勵";

    try {
        const response = await fetch(LM_STUDIO_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: LM_STUDIO_MODEL,
                messages: [
                    {
                        role: "system",
                        content: "你是一位協助社交情境練習的 AI 教練，語氣溫和、具體、鼓勵，不批判使用者。"
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 900
            })
        });

        if (!response.ok) {
            throw new Error("LM Studio API 回應失敗");
        }

        const data = await response.json();

        const feedback =
            data.choices &&
            data.choices[0] &&
            data.choices[0].message &&
            data.choices[0].message.content;

        if (!feedback) {
            throw new Error("沒有取得 AI 回饋");
        }

        feedbackElement.textContent = feedback;
        saveRecord(feedback);

    } catch (error) {
        console.error("LM Studio 連線錯誤：", error);

        const fallback =
            "1. 整體表現\n" +
            "你完成了一次完整的社交情境練習，能夠主動回應對方，也有嘗試延伸話題，這是很好的開始。\n\n" +
            "2. 做得好的地方\n" +
            "你的回覆有禮貌，也能透過共同經驗、提問或分享自己的狀況來讓對話繼續下去。\n\n" +
            "3. 可以更自然的地方\n" +
            "下次可以試著讓句子更短一點，先回應對方，再補上一個問題，這樣對話會更像自然聊天。\n\n" +
            "4. 下次可以嘗試的說法\n" +
            "「我也是第一次來，有點緊張，但跟你聊起來感覺比較放鬆。等一下如果要分組，要不要一起？」\n\n" +
            "5. 給使用者的一句鼓勵\n" +
            "主動開口本來就不容易，你已經踏出了很重要的一步，下一次會更順。";

        feedbackElement.textContent = fallback;
        saveRecord(fallback);
    }
}

// ===============================
// 紀錄
// ===============================
function saveRecord(feedback) {
    const record = {
        date: new Date().toLocaleString("zh-TW"),
        scene: currentScenarioName,
        choices: conversationChoices,
        feedback: feedback
    };

    records = JSON.parse(localStorage.getItem("socialTrainingRecords") || "[]");
    records.unshift(record);

    localStorage.setItem("socialTrainingRecords", JSON.stringify(records));

    updateHomeData();
}

function renderHistory() {
    records = JSON.parse(localStorage.getItem("socialTrainingRecords") || "[]");

    document.getElementById("dataCount").textContent = records.length;

    const historyList = document.getElementById("historyList");
    historyList.innerHTML = "";

    if (records.length === 0) {
        historyList.innerHTML = "<div class='soft-card'>目前尚無練習紀錄。</div>";
        return;
    }

    records.forEach(function (record, index) {
        const div = document.createElement("div");
        div.className = "history-item";

        div.innerHTML =
            "<h3>第 " + (records.length - index) + " 次練習</h3>" +
            "<p><strong>日期：</strong>" + record.date + "</p>" +
            "<p><strong>情境：</strong>" + record.scene + "</p>" +
            "<p><strong>AI 回饋：</strong></p>" +
            "<p>" + record.feedback + "</p>";

        historyList.appendChild(div);
    });
}

function clearHistory() {
    if (confirm("確定要清除所有練習紀錄嗎？")) {
        localStorage.removeItem("socialTrainingRecords");
        records = [];
        renderHistory();
        updateHomeData();
    }
}