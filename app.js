// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: "AIzaSyDa9q0YYhuX9go2S04OOmeJT_C4w8V1u4o",
  authDomain: "robot-dept-web.firebaseapp.com",
  projectId: "robot-dept-web",
  storageBucket: "robot-dept-web.firebasestorage.app",
  messagingSenderId: "947209726178",
  appId: "1:947209726178:web:0caa372ecd7c4ed9f4d6bb",
  measurementId: "G-0RYGLN9XXN"
};

// 파이어베이스 초기화 (Compat 방식)
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// --- 상태 관리 ---
let currentPostId = null;

// --- 요소 찾기 ---
const postList = document.getElementById('post-list');
const btnWrite = document.getElementById('btn-write');
const postModal = document.getElementById('post-modal');
const detailModal = document.getElementById('detail-modal');
const postForm = document.getElementById('post-form');
const commentForm = document.getElementById('comment-form');
const closeModal = document.querySelector('.close');
const closeDetail = document.querySelector('.close-detail');

// --- 이벤트 리스너 ---
if (btnWrite) {
    btnWrite.onclick = () => {
        document.getElementById('modal-title').innerText = "새 글 작성";
        document.getElementById('edit-id').value = "";
        postForm.reset();
        postModal.style.display = "block";
    };
}

if (closeModal) closeModal.onclick = () => postModal.style.display = "none";
if (closeDetail) closeDetail.onclick = () => detailModal.style.display = "none";

window.onclick = (event) => {
    if (event.target == postModal) postModal.style.display = "none";
    if (event.target == detailModal) detailModal.style.display = "none";
};

// --- 게시판 기능 ---

// 1. 게시글 목록 불러오기
function loadPosts() {
    db.collection("posts").orderBy("createdAt", "desc").onSnapshot((snapshot) => {
        postList.innerHTML = `
            <div style="font-weight: 700; background: #eee; display: grid; grid-template-columns: 0.5fr 3fr 1fr 1fr; padding: 10px; border-radius: 5px; margin-bottom: 5px;">
                <span>번호</span><span>제목</span><span>작성자</span><span>날짜</span>
            </div>
        `;
        let i = snapshot.size;
        snapshot.forEach((doc) => {
            const data = doc.data();
            const date = data.createdAt ? data.createdAt.toDate().toLocaleDateString() : '-';
            const item = document.createElement('div');
            item.className = 'post-item';
            item.style = "display: grid; grid-template-columns: 0.5fr 3fr 1fr 1fr; padding: 15px; border-bottom: 1px solid #eee; cursor: pointer;";
            item.innerHTML = `
                <span>${i--}</span>
                <span class="post-title" style="font-weight:600; color:#283593;">${data.title}</span>
                <span>${data.author}</span>
                <span>${date}</span>
            `;
            item.onclick = () => showDetail(doc.id);
            postList.appendChild(item);
        });
        if (snapshot.empty) {
            postList.innerHTML += '<div style="text-align:center; padding:40px; color:#999;">작성된 게시글이 없습니다. 첫 글을 남겨보세요! ✨</div>';
        }
    }, (error) => {
        console.error("Firestore 에러:", error);
        postList.innerHTML = `<div style="color:red; text-align:center; padding:20px;">데이터를 불러오지 못했습니다. 파이어베이스의 '규칙' 설정을 확인해주세요!</div>`;
    });
}

// 2. 글 쓰기 및 수정
if (postForm) {
    postForm.onsubmit = async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-id').value;
        const postData = {
            author: document.getElementById('post-author').value,
            password: document.getElementById('post-password').value,
            title: document.getElementById('post-title').value,
            content: document.getElementById('post-content').value,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        try {
            if (id) {
                await db.collection("posts").doc(id).update(postData);
                alert('수정되었습니다.');
            } else {
                postData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
                await db.collection("posts").add(postData);
                alert('글이 등록되었습니다!');
            }
            postModal.style.display = "none";
            postForm.reset();
        } catch (error) {
            console.error("저장 에러:", error);
            alert("저장에 실패했습니다. 규칙 설정을 확인하세요.");
        }
    };
}

// 3. 상세 보기
async function showDetail(id) {
    currentPostId = id;
    const docSnap = await db.collection("posts").doc(id).get();
    if (docSnap.exists) {
        const data = docSnap.data();
        const date = data.createdAt ? data.createdAt.toDate().toLocaleString() : '-';
        document.getElementById('detail-body').innerHTML = `
            <h2 style="margin-bottom:10px; color:#283593;">${data.title}</h2>
            <div style="color:#666; margin-bottom:20px; font-size:0.9rem; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                작성자: <b>${data.author}</b> | ${date}
            </div>
            <div style="white-space: pre-wrap; padding:20px; background:#f9f9f9; border-radius:10px; min-height:150px; line-height:1.8;">${data.content}</div>
        `;
        detailModal.style.display = "block";
        loadComments(id);
    }
}

// 4. 수정/삭제 버튼
document.getElementById('btn-edit').onclick = async () => {
    const pwd = prompt("비밀번호를 입력하세요:");
    const docSnap = await db.collection("posts").doc(currentPostId).get();
    if (docSnap.data().password === pwd) {
        const data = docSnap.data();
        document.getElementById('modal-title').innerText = "글 수정";
        document.getElementById('edit-id').value = currentPostId;
        document.getElementById('post-author').value = data.author;
        document.getElementById('post-password').value = data.password;
        document.getElementById('post-title').value = data.title;
        document.getElementById('post-content').value = data.content;
        detailModal.style.display = "none";
        postModal.style.display = "block";
    } else {
        alert("비밀번호가 틀렸습니다!");
    }
};

document.getElementById('btn-delete').onclick = async () => {
    const pwd = prompt("삭제를 위해 비밀번호를 입력하세요:");
    const docSnap = await db.collection("posts").doc(currentPostId).get();
    if (docSnap.data().password === pwd) {
        if(confirm("정말로 삭제하시겠습니까?")) {
            await db.collection("posts").doc(currentPostId).delete();
            detailModal.style.display = "none";
            alert("삭제되었습니다.");
        }
    } else {
        alert("비밀번호가 틀렸습니다!");
    }
};

// 5. 댓글 불러오기
function loadComments(postId) {
    db.collection("comments").where("postId", "==", postId).orderBy("createdAt", "asc").onSnapshot((snapshot) => {
        const commentList = document.getElementById('comment-list');
        commentList.innerHTML = "";
        snapshot.forEach((doc) => {
            const data = doc.data();
            const date = data.createdAt ? data.createdAt.toDate().toLocaleString() : '-';
            const div = document.createElement('div');
            div.style = "padding: 12px; background: #f1f3f9; border-radius: 8px; margin-bottom: 8px; border-left: 4px solid #283593;";
            div.innerHTML = `
                <div style="font-weight:700; font-size:0.85rem; margin-bottom:4px;">${data.author} <span style="font-weight:400; color:#888; margin-left:8px;">${date}</span></div>
                <div style="font-size:0.95rem;">${data.content}</div>
            `;
            commentList.appendChild(div);
        });
    });
}

if (commentForm) {
    commentForm.onsubmit = async (e) => {
        e.preventDefault();
        const author = document.getElementById('comment-author').value;
        const content = document.getElementById('comment-text').value;

        try {
            await db.collection("comments").add({
                postId: currentPostId,
                author,
                content,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            commentForm.reset();
        } catch (error) {
            console.error("댓글 저장 에러:", error);
        }
    };
}

// --- Club Tab Logic ---
const clubData = {
    'MAS': {
        title: 'MAS',
        desc: 'MAS는 학교에서 배우는 것 뿐만 아니라 더 나아가 사회에 도움이 될 수 있는 로봇을 직접 만들어 각종 대회에 출전해 학생들끼리 서로 협업하며 자신의 전공지식과 역량을 같이 키워나가는 로봇소프트웨어공학부 전공동아리입니다.',
        img: 'https://img.freepik.com/free-photo/automation-concept-with-high-tech-robot_23-2151028711.jpg',
        link: 'https://www.dongyang.ac.kr/dmu/4504/subview.do'
    },
    'MCA': {
        title: 'MCA',
        desc: 'MCA는 로봇 제어 및 애플리케이션 개발을 주력으로 하는 동아리로, 임베디드 프로그래밍과 데이터 처리를 전문적으로 학습하고 프로젝트를 수행합니다.',
        img: 'https://img.freepik.com/free-photo/high-angle-robotic-arm-desk_23-2149313264.jpg',
        link: 'https://www.dongyang.ac.kr/dmu/4505/subview.do'
    },
    'MoAS': {
        title: 'MoAS',
        desc: 'MoAS는 자율 주행 로봇과 모빌리티 소프트웨어를 연구하며, 각종 지능형 이동체 대회에 참가하여 실력을 쌓는 동아리입니다.',
        img: 'https://img.freepik.com/free-photo/self-driving-car-future-smart-city-background_53876-139722.jpg',
        link: 'https://www.dongyang.ac.kr/dmu/4506/subview.do'
    },
    'SMART': {
        title: 'SMART',
        desc: 'SMART는 스마트팩토리 및 자동화 시스템 구축을 목표로, 산업용 로봇과 IoT 기술을 접목한 실무 중심의 프로젝트를 진행합니다.',
        img: 'https://img.freepik.com/free-photo/industrial-robot-working-factory-smart-manufacturing-concept_53876-153689.jpg',
        link: 'https://www.dongyang.ac.kr/dmu/4507/subview.do'
    },
    'UR': {
        title: 'UR',
        desc: 'UR(Universal Robot)은 서비스 로봇과 협동 로봇 분야를 연구하며, 인간과 로봇의 상호작용(HRI)을 위한 소프트웨어 개발에 집중합니다.',
        img: 'https://img.freepik.com/free-photo/robot-waiter-concept_23-2151028612.jpg',
        link: 'https://www.dongyang.ac.kr/dmu/4508/subview.do'
    },
    '지능형로봇': {
        title: '지능형로봇',
        desc: '지능형로봇 동아리는 인공지능(AI)과 로봇 공학의 결합을 연구하며, 딥러닝 기반의 이미지 인식 및 판단 시스템을 개발합니다.',
        img: 'https://img.freepik.com/free-photo/standard-quality-control-concept-m_23-2150038416.jpg',
        link: 'https://www.dongyang.ac.kr/dmu/4509/subview.do'
    }
};

window.showClub = function(name) {
    const club = clubData[name];
    const display = document.getElementById('club-display');
    
    // Tab Button active class
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => {
        if(btn.innerText === name) btn.classList.add('active');
        else btn.classList.remove('active');
    });

    display.innerHTML = `
        <div class="club-card">
            <div class="club-info">
                <h4>${club.title}</h4>
                <p>${club.desc}</p>
                <button class="primary-btn" style="margin-top:20px;" onclick="window.open('${club.link}', '_blank')">공식 페이지 방문</button>
            </div>
            <div class="club-image">
                <img src="${club.img}" alt="${club.title}">
            </div>
        </div>
    `;
}

// Initial Club Load
showClub('MAS');

// --- Page Switching Logic ---
const pageData = {
    'intro': {
        title: '학과소개',
        content: `
            <div class="subpage-card">
                <h2>로봇소프트웨어과 소개</h2>
                <p>지능형 로봇 산업의 수요에 발맞추어 로봇 소프트웨어 운용 및 개발 능력을 갖춘 전문 기술 인재를 양성합니다.</p>
                <img src="https://img.freepik.com/free-photo/industrial-robot-working-factory-smart-manufacturing-concept_53876-153689.jpg" style="width:100%; border-radius:15px; margin:20px 0;">
                <h3>교육 목표</h3>
                <ul>
                    <li>로봇 소프트웨어 운용 및 유지보수 전문가 양성</li>
                    <li>인공지능(AI) 기반 로봇 제어 기술 습득</li>
                    <li>프로젝트 중심의 현장 실무 맞춤형 교육</li>
                </ul>
            </div>
        `
    },
    'curriculum': {
        title: '교육과정',
        content: `
            <div class="subpage-card">
                <h2>학년별 교육 과정</h2>
                <table class="curriculum-table">
                    <tr><th>학년</th><th>주요 교과목</th></tr>
                    <tr><td>1학년</td><td>컴퓨터 프로그래밍 기초, 3차원 CAD, 지능형 로봇 개론</td></tr>
                    <tr><td>2학년</td><td>파이썬 프로그래밍, 로봇 오퍼레이션, 임베디드 시스템</td></tr>
                    <tr><td>3학년</td><td>인공지능 실무, 스마트팩토리 프로젝트, 캡스톤 디자인</td></tr>
                </table>
            </div>
        `
    },
    'faculty': {
        title: '교수소개',
        content: `
            <div class="subpage-card" style="padding: 30px;">
                <h2 style="margin-bottom:30px; text-align:center;">교수 소개</h2>
                <div class="faculty-grid">
                    <div class="faculty-card">
                        <h4>김학성 교수</h4>
                        <div class="f-info"><strong>전공:</strong> 전력전자</div>
                        <div class="f-info"><strong>연구실:</strong> 6호관 524</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-1839</div>
                        <div class="f-info"><strong>담당:</strong> 전기회로, 전자회로, PLC</div>
                        <div class="f-tag">학부장/학과장</div>
                    </div>
                    <div class="faculty-card">
                        <h4>황일규 교수</h4>
                        <div class="f-info"><strong>전공:</strong> 지능형로봇, CAD/CAM</div>
                        <div class="f-info"><strong>연구실:</strong> 6호관 528</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-1834</div>
                        <div class="f-info"><strong>담당:</strong> 파이썬, 윈도우즈프로그래밍</div>
                    </div>
                    <div class="faculty-card">
                        <h4>이영화 교수</h4>
                        <div class="f-info"><strong>전공:</strong> 로봇/자동화기구 설계</div>
                        <div class="f-info"><strong>연구실:</strong> 6호관 525</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-1836</div>
                        <div class="f-info"><strong>담당:</strong> 로보틱스, 기구학, 메카니즘</div>
                    </div>
                    <div class="faculty-card">
                        <h4>황우현 교수</h4>
                        <div class="f-info"><strong>전공:</strong> 스마트팩토리, 인공지능</div>
                        <div class="f-info"><strong>연구실:</strong> 6호관 540</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-1837</div>
                        <div class="f-info"><strong>담당:</strong> 지능제어, 반도체공정제어</div>
                    </div>
                    <div class="faculty-card">
                        <h4>이강희 교수</h4>
                        <div class="f-info"><strong>전공:</strong> 로봇자동화, 생산제조</div>
                        <div class="f-info"><strong>연구실:</strong> 6호관 514</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-1838</div>
                        <div class="f-info"><strong>담당:</strong> CAD, 생산공학응용, 요소설계</div>
                    </div>
                    <div class="faculty-card">
                        <h4>정준 교수</h4>
                        <div class="f-info"><strong>전공:</strong> 서보 제어, MCU 응용</div>
                        <div class="f-info"><strong>연구실:</strong> 6호관 530</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-5242</div>
                        <div class="f-info"><strong>담당:</strong> MCU, 펌웨어, 통신</div>
                    </div>
                    <div class="faculty-card">
                        <h4>정도관 교수</h4>
                        <div class="f-info"><strong>전공:</strong> 정밀기계시스템, 메카트로닉스</div>
                        <div class="f-info"><strong>연구실:</strong> 6호관 516</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-5186</div>
                        <div class="f-info"><strong>담당:</strong> 공압제어, 기계제작법</div>
                        <div class="f-tag">기획혁신부처장</div>
                    </div>
                    <div class="faculty-card">
                        <h4>신현표 부교수</h4>
                        <div class="f-info"><strong>전공:</strong> 로봇 설계</div>
                        <div class="f-info"><strong>연구실:</strong> 6호관 517</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-1816</div>
                        <div class="f-info"><strong>담당:</strong> 로보틱스, 로봇오퍼레이션</div>
                    </div>
                    <div class="faculty-card">
                        <h4>김유석 조교수</h4>
                        <div class="f-info"><strong>전공:</strong> 반도체 설비/공정</div>
                        <div class="f-info"><strong>연구실:</strong> 6호관 522</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-1772</div>
                        <div class="f-info"><strong>담당:</strong> 반도체 기초, 제조공정</div>
                    </div>
                    <div class="faculty-card">
                        <h4>최상현 조교수</h4>
                        <div class="f-info"><strong>전공:</strong> 반도체 공정/인프라</div>
                        <div class="f-info"><strong>연구실:</strong> 2호관 410</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-1946</div>
                        <div class="f-info"><strong>담당:</strong> 엔지니어링기초, 로봇기초실습</div>
                    </div>
                    <div class="faculty-card">
                        <h4>김재훈 조교수</h4>
                        <div class="f-info"><strong>전공:</strong> 모션컨트롤러, AI로봇제어</div>
                        <div class="f-info"><strong>연구실:</strong> 2호관 501</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-1970</div>
                        <div class="f-info"><strong>담당:</strong> 모터제어, 센서활용, 아두이노</div>
                    </div>
                    <div class="faculty-card">
                        <h4>이종명 조교수</h4>
                        <div class="f-info"><strong>전공:</strong> 기구학, 컴퓨터 프로그래밍</div>
                        <div class="f-info"><strong>연구실:</strong> 2호관 504</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-5188</div>
                        <div class="f-info"><strong>담당:</strong> Lab VIEW, SCADA, 공업수학</div>
                    </div>
                    <div class="faculty-card">
                        <h4>이중철 조교수</h4>
                        <div class="f-info"><strong>전공:</strong> 컴퓨터공학, 인공지능</div>
                        <div class="f-info"><strong>연구실:</strong> 2호관 410</div>
                        <div class="f-info"><strong>연락처:</strong> 02-2610-1926</div>
                        <div class="f-info"><strong>담당:</strong> 인공지능개론, 파이썬, 모바일</div>
                    </div>
                </div>
            </div>
        `
    },
    'album': {
        title: '학과앨범',
        content: `
            <div class="subpage-card">
                <h2>학과 활동 앨범</h2>
                <div class="album-grid">
                    <img src="https://img.freepik.com/free-photo/standard-quality-control-concept-m_23-2150038416.jpg" alt="Album 1">
                    <img src="https://img.freepik.com/free-photo/high-angle-robotic-arm-desk_23-2149313264.jpg" alt="Album 2">
                    <img src="https://img.freepik.com/free-photo/robot-waiter-concept_23-2151028612.jpg" alt="Album 3">
                </div>
            </div>
        `
    },
    'notice': {
        title: '학과공지',
        content: `
            <div class="subpage-card">
                <h2>학과 전체 공지사항</h2>
                <p>학교 공식 페이지에서 실시간 공지를 확인하실 수 있습니다.</p>
                <button class="primary-btn" onclick="window.open('https://www.dongyang.ac.kr/dmu/4502/subview.do', '_blank')">공식 공지게시판 가기</button>
            </div>
        `
    }
};

window.showPage = function(pageName) {
    const homeView = document.getElementById('view-home');
    const subpageView = document.getElementById('view-subpage');
    const content = document.getElementById('subpage-content');

    if (pageName === 'home') {
        homeView.style.display = 'block';
        subpageView.style.display = 'none';
        window.scrollTo(0, 0);
    } else {
        homeView.style.display = 'none';
        subpageView.style.display = 'block';
        const data = pageData[pageName];
        content.innerHTML = data.content;
        window.scrollTo(0, 0);
    }
};

// --- Language Switch Logic ---
window.changeLanguage = function(langCode) {
    const select = document.querySelector('.goog-te-combo');
    if (select) {
        select.value = langCode;
        select.dispatchEvent(new Event('change'));
    }
};

// 시작!
loadPosts();
