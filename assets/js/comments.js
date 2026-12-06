
const API_URL = "https://api.thalzryn.com/api/blog/comments";

document.addEventListener("DOMContentLoaded", () => {
    const listEl = document.getElementById("comments-list");
    const formEl = document.getElementById("comment-form");
    const submitBtn = document.getElementById("submit-btn");

    if (!listEl || !formEl || !submitBtn) return;

    const escapeHtml = str => String(str).replace(/[&<>"']/g, m => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[m]));

    // 1. 获取并渲染留言列表
    async function fetchComments() {
        try {
            const res = await fetch(API_URL, {
                method: "GET"
            });

            const data = await res.json();

            if (data.success && data.comments && data.comments.length > 0) {
                listEl.innerHTML = data.comments.map(c => `
                    <div class="comment-item">
                        <div class="comment-header">
                            <span class="comment-nickname">${escapeHtml(c.nickname)}</span>
                            <span class="comment-date">${new Date(c.created_at).toLocaleString('zh-TW', {
                                hour12: false
                            })}</span>
                        </div>
                        <p class="comment-content">${escapeHtml(c.content)}</p>
                    </div>
                `).join("");

            } else if (data.success) {
                listEl.innerHTML = `
                    <p class="comment-state-text">
                        目前尚无留言，欢迎留下第一条留言。
                    </p>
                `;

            } else {
                listEl.innerHTML = `
                    <p class="comment-state-text">
                        载入失败：${escapeHtml(data.error || "未知错误")}
                    </p>
                `;
            }

        } catch (e) {
            listEl.innerHTML = `
                <p class="comment-state-text">
                    网络连接失败，请稍后再试。
                </p>
            `;
        }
    }

    // 2. 发送新留言
    formEl.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nickname = document.getElementById("nickname").value.trim();
        const content = document.getElementById("content").value.trim();

        if (!nickname || !content) return;

        if (nickname.length > 20 || content.length > 500) {
            alert("昵称或留言内容超出长度限制");
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerText = "传送中...";

        try {
            const res = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nickname,
                    content
                })
            });

            const data = await res.json();

            if (data.success) {
                document.getElementById("content").value = "";
                await fetchComments();

            } else {
                alert("传送失败：" + (data.error || "未知错误"));
            }

        } catch (e) {
            alert("网络错误，传送失败");

        } finally {
            submitBtn.disabled = false;
            submitBtn.innerText = "发送留言";
        }
    });

    // 页面加载时获取留言
    fetchComments();
});
