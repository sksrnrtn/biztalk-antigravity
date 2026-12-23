const isLocalSeparateOrigin =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1") &&
    window.location.port !== "8000");

const API_BASE = isLocalSeparateOrigin ? "http://localhost:8000" : "";

const targetButtons = document.querySelectorAll(".target-btn");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const errorMessage = document.getElementById("errorMessage");
const copyStatus = document.getElementById("copyStatus");

let copyTimerId = null;

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function setLoading(isLoading) {
  loadingIndicator.hidden = !isLoading;
  convertBtn.disabled = isLoading;
}

targetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    targetButtons.forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    clearError();
  });
});

async function convertTone() {
  const text = inputText.value.trim();
  const activeTarget = document.querySelector(".target-btn.active");
  const targetAudience = activeTarget?.dataset.target;

  if (!targetAudience) {
    showError("받는 사람(수신 대상)을 선택해주세요.");
    return;
  }

  if (!text) {
    showError("변환할 내용을 입력해주세요.");
    inputText.focus();
    return;
  }

  clearError();
  copyStatus.textContent = "";
  setLoading(true);

  try {
    const response = await fetch(`${API_BASE}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        target_audience: targetAudience,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || "변환 요청 처리 중 오류가 발생했습니다.");
    }

    outputText.value = data.converted_text;
    copyBtn.disabled = !data.converted_text;
  } catch (error) {
    showError(error.message || "변환 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
  } finally {
    setLoading(false);
  }
}

async function copyResult() {
  const text = outputText.value;
  if (!text) {
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    outputText.select();
    const copied = document.execCommand("copy");
    if (!copied) {
      showError("클립보드 복사에 실패했습니다. 직접 선택하여 복사해주세요.");
      return;
    }
  }

  copyStatus.textContent = "복사되었습니다.";
  if (copyTimerId) {
    clearTimeout(copyTimerId);
  }
  copyTimerId = setTimeout(() => {
    copyStatus.textContent = "";
  }, 2000);
}

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
