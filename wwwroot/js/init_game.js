var canvas, stage, exportRoot, anim_container, dom_overlay_container, fnStartAnimation, lib, loader, AdobeAn0, AdobeAn1000, urlData;

function urlSettings() {
    return {
        characters: 4,
        display: "HH:MM:SS",
        language: "english",
        musicOff: "false",
        sfxOff: "false",
        r: "",
        c: "1",
        v: "1",
        clock: "",
        countdown: "00:00:10",
        ns: "duck0",
        bubble: "true",
        userType: "premium",
        volume: "80"
    };
}

window.initGame = function () {
    urlData = urlSettings();

    // Mock currentGame if not set via postMessage
    if (!window.currentGame) {
        window.currentGame = {
            subscription: { plan: "free" },
            room_id: null,
            user_list: []
        };
    }

    window.addEventListener("message", (function (e) {
        if (e.data?.type === "gameData") {
            window.currentGame = e.data?.game;
        }
    }));

    anim_container = document.getElementById("animation_container");
    dom_overlay_container = document.getElementById("dom_overlay_container");

    var comp = AdobeAn.getComposition("82FF19653FF5584EBED3897B2F75DA5A");
    lib = comp.getLibrary();

    canvas = createHiPPICanvas(lib.properties.width, lib.properties.height);
    canvas.id = "canvas";
    canvas.oncontextmenu = function () { return !1 };

    anim_container.appendChild(canvas);

    createjs.MotionGuidePlugin.install();
    (loader = new createjs.LoadQueue(!0)).installPlugin(createjs.Sound);
    loader.addEventListener("fileload", (function (t) { handleFileLoad(t, comp) }));
    loader.addEventListener("complete", (function (t) { handleComplete(t, comp) }));
    loader.addEventListener("progress", (function (t) { handleProgress(t, comp) }));
    loader.addEventListener("error", (function (t) { handleError(t, comp) }));

    lib.properties.manifest.push({ id: "sounds", src: "./sounds/sounds.json" });
    lib.properties.manifest.push({ id: "cheer0", src: "./sounds/cheer.mp3" });
    lib.properties.manifest.push({ id: "airhorn0", src: "./sounds/airhorn.mp3" });
    lib.properties.manifest.push({ id: "duck0", src: "./sounds/duck0.mp3" });
    lib.properties.manifest.push({ id: "duck1", src: "./sounds/duck1.mp3" });
    lib.properties.manifest.push({ id: "duck2", src: "./sounds/duck2.mp3" });
    lib.properties.manifest.push({ id: "premium0", src: "./js/premium0.js", crossOrigin: "Anonymous" });
    lib.properties.manifest.push({ id: "premium1000", src: "./js/premium1000.js", crossOrigin: "Anonymous" });

    loader.loadManifest(lib.properties.manifest);
}

function handleError(e, t) {
    console.error("Asset load error:", e);
}

function handleProgress(e, t) {
    var loaderEl = document.getElementById("loader");
    if (loaderEl) loaderEl.innerHTML = Math.round(100 * e.progress) + "% loaded";
}

function handleFileLoad(e, t) {
    var n = t.getImages();
    if (e && e.item.type === "image") { n[e.item.id] = e.result; }
}

function handleComplete(e, t) {
    loader.removeAllEventListeners();
    var loaderEl = document.getElementById("loader");
    if (loaderEl) loaderEl.innerHTML = "initializing...";

    var ss = t.getSpriteSheet();
    var queue = e.target;
    var ssMetadata = lib.ssMetadata;
    for (var i = 0; i < ssMetadata.length; i++) {
        ss[ssMetadata[i].name] = new createjs.SpriteSheet({
            images: [queue.getResult(ssMetadata[i].name)],
            frames: ssMetadata[i].frames
        });
    }

    exportRoot = new lib.index();
    stage = new lib.Stage(canvas);
    createjs.Touch.enable(stage);

    urlData.logo = queue.getResult("logo");
    var soundsData = queue.getResult("sounds");
    urlData.sounds = soundsData ? soundsData.sounds : [];

    if (window.AdobeAn0) {
        var comp0 = window.AdobeAn0.getComposition("0FE374AEF6761E4CBF0E4792A1297DA6");
        if (comp0) urlData.premium0 = new (comp0.getLibrary().Premium0)();
    }
    if (window.AdobeAn1000) {
        var comp1000 = window.AdobeAn1000.getComposition("7B005B36460FE74F8BF7410B8A8405A3");
        if (comp1000) urlData.premium1000 = new (comp1000.getLibrary().Premium1000)();
    }

    fnStartAnimation = function () {
        stage.addChild(exportRoot);
        createjs.Ticker.framerate = lib.properties.fps;
        createjs.Ticker.addEventListener("tick", stage);
    };

    AdobeAn.makeResponsive(true, "both", true, 1, [canvas, anim_container, dom_overlay_container]);
    AdobeAn.compositionLoaded(lib.properties.id);
    fnStartAnimation();

    setTimeout((function () {
        console.log("Launching Main with:", urlData);
        if (typeof Main === "function") {
            try {
                Main(urlData);
                if (loaderEl) loaderEl.style.display = "none";
            } catch (err) {
                console.error("Error in Main function:", err);
                console.error("Stack trace:", err.stack);
                if (loaderEl) loaderEl.innerHTML = "Error: " + err.message + "<br><small style='font-size:10px'>" + err.stack.split('\n')[0] + "</small>";
            }
        } else {
            console.error("Main function not found!");
            if (loaderEl) loaderEl.innerHTML = "Error: Main function not found";
        }
    }), 500);
}

function createHiPPICanvas(w, h) {
    var canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.style.display = "block";
    return canvas;
}
