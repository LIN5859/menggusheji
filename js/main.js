document.addEventListener("DOMContentLoaded", function () {
    const interactionVideo = document.getElementById("interaction-video");
    const interactionStatus = document.getElementById("interaction-video-status");

    if (interactionVideo && interactionStatus) {
        const videoSource = interactionVideo.querySelector("source");

        videoSource.addEventListener("error", function () {
            interactionStatus.hidden = false;
        });

        interactionVideo.addEventListener("loadedmetadata", function () {
            interactionStatus.hidden = true;
        });
    }
    const frame = document.getElementById("preview-frame");
    const caption = document.getElementById("preview-caption");
    const tabs = document.querySelectorAll(".preview-tab");
    const captions = {
        home: "首页为十二盟市地图，点击地图或右侧索引可阅读对应城市的详情。",
        city: "以呼和浩特市为例，点击盟市后在右侧展示详细介绍、图片与主打项目。",
        horse: "点击骑马人物，查看快马、走马、少年骑手及比赛规则。",
        wrestling: "点击搏克人物，查看传统摔跤的特点、胜负规则和卓得格服饰。",
        archery: "点击射箭人物，查看静射、骑射及传统弓箭介绍。"
    };

    tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            const state = tab.dataset.preview;
            tabs.forEach(function (item) {
                item.classList.toggle("active", item === tab);
            });
            frame.src = state === "home" ? "demo/index.html" : "demo/index.html?preview=" + state;
            caption.textContent = captions[state];
        });
    });

    function copyFallback(text) {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand("copy");
        area.remove();
        return copied;
    }

    document.querySelectorAll(".copy-button").forEach(function (button) {
        button.addEventListener("click", async function () {
            const code = button.closest(".code-card").querySelector("code").textContent;
            let copied = false;

            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(code);
                    copied = true;
                } else {
                    copied = copyFallback(code);
                }
            } catch (error) {
                copied = copyFallback(code);
            }

            button.textContent = copied ? "已复制" : "请手动选择代码";
            setTimeout(function () {
                button.textContent = "复制代码";
            }, 1600);
        });
    });
});
