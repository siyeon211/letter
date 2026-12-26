const ADMIN_PW = "0514";
const STORAGE_KEY = "year_end_letters_v1";

// 처음 실행 시 기본으로 들어있는 예시 편지 데이터
const DEFAULT_LETTERS = [
  {
    pw: "0315",
    title: "예시 편지",
    content: "올 한 해도 정말 고마웠어!\n새해에도 좋은 일만 가득하자.",
    paper: "paper1.png",
    bg: "bg1.jpg",
    read: false
  }
];

let letters = loadLetters();
let editingIndex = null;

function loadLetters() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : DEFAULT_LETTERS;
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(letters));
}

// 배경음악 켜기/끄기
function toggleBgm() {
  const bgm = document.getElementById("bgm");
  const btn = document.getElementById("bgm-btn");
  if (bgm.paused) {
    bgm.play();
    btn.textContent = "🔇 음악 끄기";
  } else {
    bgm.pause();
    btn.textContent = "🎵 음악 켜기";
  }
}

// 화면 전환 헬퍼
function showScreen(id) {
  document.getElementById("main-screen").classList.add("hidden");
  document.getElementById("letter-screen").classList.add("hidden");
  document.getElementById("admin-screen").classList.add("hidden");
  document.getElementById(id).classList.remove("hidden");
}

// 처음으로 돌아가기
function goHome() {
  document.body.style.backgroundImage = "none";
  document.getElementById("pw-input").value = "";
  document.getElementById("error-msg").textContent = "";
  showScreen("main-screen");
}

// 편지 열기 또는 관리자 페이지 진입
function openLetter() {
  const inputPw = document.getElementById("pw-input").value.trim();
  const errorMsg = document.getElementById("error-msg");

  if (!inputPw) {
    errorMsg.textContent = "생일을 입력해주세요.";
    return;
  }

  // 0514 입력 시 관리자 페이지 이동
  if (inputPw === ADMIN_PW) {
    renderAdminList();
    document.getElementById("editor-box").classList.add("hidden");
    showScreen("admin-screen");
    return;
  }

  // 생일(비밀번호)과 일치하는 편지 찾기
  const found = letters.find((item) => item.pw === inputPw);
  if (!found) {
    errorMsg.textContent = "일치하는 편지가 없습니다. 생일을 다시 확인해주세요.";
    return;
  }

  // 읽음 상태로 변경 및 저장
  found.read = true;
  saveToStorage();

  // 편지별 배경화면과 편지지 적용
  document.body.style.backgroundImage = `url('${found.bg}')`;
  const card = document.getElementById("letter-card");
  card.style.backgroundImage = `url('${found.paper}')`;

  document.getElementById("letter-title").textContent = found.title;
  document.getElementById("letter-content").textContent = found.content;
  showScreen("letter-screen");
}

// 관리자 페이지: 비밀번호 리스트 그리기
function renderAdminList() {
  const listEl = document.getElementById("letter-list");
  listEl.innerHTML = "";

  letters.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "letter-item";
    row.onclick = () => openEditor(index);

    const statusBadge = item.read
      ? `<span class="badge-read">읽음</span>`
      : `<span class="badge-unread">안 읽음</span>`;

    row.innerHTML = `
      <div>
        <strong>${item.pw}</strong> — ${item.title}
      </div>
      ${statusBadge}
    `;
    listEl.appendChild(row);
  });
}

// 새 편지 추가 버튼
function createNewLetter() {
  editingIndex = null;
  document.getElementById("edit-pw").value = "";
  document.getElementById("edit-title").value = "";
  document.getElementById("edit-paper").value = "paper1.png";
  document.getElementById("edit-bg").value = "bg1.jpg";
  document.getElementById("edit-content").value = "";
  document.getElementById("editor-box").classList.remove("hidden");
}

// 기존 편지 편집창 열기
function openEditor(index) {
  editingIndex = index;
  const item = letters[index];
  document.getElementById("edit-pw").value = item.pw;
  document.getElementById("edit-title").value = item.title;
  document.getElementById("edit-paper").value = item.paper;
  document.getElementById("edit-bg").value = item.bg;
  document.getElementById("edit-content").value = item.content;
  document.getElementById("editor-box").classList.remove("hidden");
}

// 편지 저장
function saveLetter() {
  const pw = document.getElementById("edit-pw").value.trim();
  const title = document.getElementById("edit-title").value.trim();
  const paper = document.getElementById("edit-paper").value;
  const bg = document.getElementById("edit-bg").value;
  const content = document.getElementById("edit-content").value;

  if (!pw || !title) {
    alert("비밀번호(생일)와 제목은 꼭 입력해주세요!");
    return;
  }

  const newData = {
    pw,
    title,
    paper,
    bg,
    content,
    read: editingIndex !== null ? letters[editingIndex].read : false
  };

  if (editingIndex === null) {
    letters.push(newData);
  } else {
    letters[editingIndex] = newData;
  }

  saveToStorage();
  renderAdminList();
  alert("저장되었습니다!");
}

// 편지 삭제
function deleteLetter() {
  if (editingIndex === null) return;
  if (!confirm("이 편지를 정말 삭제할까요?")) return;
  letters.splice(editingIndex, 1);
  saveToStorage();
  renderAdminList();
  document.getElementById("editor-box").classList.add("hidden");
}