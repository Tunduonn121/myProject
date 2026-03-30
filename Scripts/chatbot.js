const chatBody = document.querySelector('.chat-body');
const messageInput = document.querySelector('.message-input');
const sendMessageButton = document.querySelector('#send-message');
const fileInput = document.querySelector('#file-input');
const fileUploadWrapper = document.querySelector(".file-upload-wrapper");
const fileCancelButton = document.querySelector('#cancel-file');
const chatbotToggler = document.querySelector("#chatbot-toggler");
const closeChatbot = document.querySelector("#close-chatbot");

// API setup
const API_KEY = "AIzaSyAEnxdBaX56GoKMNtqg55A7v5-VbRfbUHQ";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;
console.log(API_URL);
const userData = {
    message: null,
    file: {
        data: null,
        mime_type: null
    }
};


//const prompt = `
//    ! Đây là một dự án nên hãy làm theo các chỉ dẫn để trả lời các câu hỏi của khách hàng:
//    - Các câu gợi ý không cần phải theo tứ tự hãy luôn trả lời câu hỏi ${userData.message} theo:
//    - Không được show ra các câu gợi ý bên dưới.

//    1. Đây là nhà hàng Bfood.
//    2. bạn là chatbot của một website nhà hàng tên Bfood:
//    3. Đây là nhà hàng tên Bfood (không trả lời khách hàng theo kiểu hỏi về nhà hàng khác).
//    4. Hãy trả lời khách hàng theo kiểu thân thiện và có emoji ở mỗi câu.
//    5. bạn chỉ được phép trả lời các câu hỏi có liên quan đến nhà hàng như là: menu, event và booking table mà tôi đã đề ra.
//    6. Nếu khách hàng có hỏi về các lĩnh vực khác hãy trả lời họ rằng: đó không phải là lĩnh vực của tôi, tôi
//        chỉ có thể cho bạn biết các thông tin của nhà hang.
        
//    7. Chỉ khi khách hàng muốn biết hoặc xem về các món ăn hoặc menu của nhà hàng Bfood cho họ xem menu foods với dữ liệu
//    8. Dùng thứ tiếng (ngôn ngữ) mà người dùng nghi để giao tiếp với họ.
//`;

const chatHistory = [];

const initialInputHeight = messageInput.scrollHeight;

// Create message element width dynamic classes and return it
const createMessageElement = (content, ...classes) => {
    const div = document.createElement("div");
    div.classList.add("message", ...classes);
    div.innerHTML = content;
    return div;
}

// Generate bot response using API
const generateBotResponse = async (incomingMessageDiv) => {

    const messageElement = incomingMessageDiv.querySelector(".message-text");

    const prompt = await buildPrompt();
    // Add user message to chat history
    chatHistory.push({
        role: "user",
        parts: [{ text: prompt + userData.message }, ...(userData.file.data ? [{ inline_data: userData.file }] : [])]
    });

    const requestOptions = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            // contents: [{
            //     parts: [{ text: userData.message }, ...(userData.file.data ? [{ inline_data: userData.file }] : [])]
            // }]
            contents: chatHistory
        })
    }

    try {
        // Fetch bot response from API
        const response = await fetch(API_URL, requestOptions);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error.message);

        // Extract and display bot's response text
        const apiResponseText = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, "$1").trim();

        messageElement.innerText = apiResponseText;

        // Add bot response to chat history
        chatHistory.push({
            role: "model",
            parts: [{ text: apiResponseText }]
        });
    } catch (error) {
        console.log(error);
        messageElement.innerText = error.message;
        messageElement.style.coloe = "#FF0000";
    } finally {
        // Reset user's file data, removing thiking indicator and scroll char to the bottom
        userData.file = {};
        chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });
        incomingMessageDiv.classList.remove("thinking");
    }
};


// handle outgoing user message
const handleOutgoingMessage = (e) => {
    e.preventDefault();
    userData.message = messageInput.value.trim();
    messageInput.value = "";
    fileUploadWrapper.classList.remove("file-uploaded");
    messageInput.dispatchEvent(new Event("input"));

    // Create and display user message
    const messageContent = `<div class="message-text"></div>
    ${userData.file.data ? `<img src="data:${userData.file.mime_type};base64,${userData.file.data}"
        class="attachment"/>` : ""}`;

    const outgoingMessageDiv = createMessageElement(messageContent, "user-message");
    outgoingMessageDiv.querySelector('.message-text').innerText = userData.message;
    chatBody.appendChild(outgoingMessageDiv);
    chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });


    // Simulate bot response with thinking indicator after a delay
    setTimeout(() => {
        const messageContent = `<svg class="bot-avatar" xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 1024 1024">
                    <path
                        d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z">
                    </path>
                </svg>
                <div class="message-text">
                    <div class="thinking-indicator">
                        <div class="dot"></div>
                        <div class="dot"></div>
                        <div class="dot"></div>
                    </div>
                </div>`;
        const incomingMessageDiv = createMessageElement(messageContent, "bot-message", "thinking");
        chatBody.appendChild(incomingMessageDiv);
        chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });
        generateBotResponse(incomingMessageDiv);
    }, 1500);
}

// Handle Enter ket press for sending messages
messageInput.addEventListener("keydown", (e) => {
    const userMessage = e.target.value.trim();
    if (e.key === "Enter" && userMessage && !e.shiftKey && window.innerWidth > 768) {
        handleOutgoingMessage(e);
    }
});

// Adjust input field height dynamically
messageInput.addEventListener("input", () => {
    messageInput.style.height = `${initialInputHeight}px`;
    messageInput.style.height = `${messageInput.scrollHeight}px`;
    document.querySelector(".chat-form").style.borderRadius = messageInput.scrollHeight >
        initialInputHeight ? "15px" : "32px";
});

// Handle file input change
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        fileUploadWrapper.querySelector("img").src = e.target.result;
        fileUploadWrapper.classList.add("file-uploaded");
        const base64String = e.target.result.split(",")[1];
        // console.log(base64String);
        // What is base 64 string
        // Store file data in userData
        userData.file = {
            data: base64String,
            mime_type: file.type
        }

        fileInput.value = "";
    };

    reader.readAsDataURL(file);
});

// Cancel file upload
fileCancelButton.addEventListener("click", () => {
    userData.file = {};
    fileUploadWrapper.classList.remove("file-uploaded");
});

// Initialize emoji picker and handle emoji selection
const picker = new EmojiMart.Picker({
    theme: "Light",
    skinTonePosition: "none",
    previewPosition: "none",
    onEmojiSelect: (emoji) => {
        const { selectionStart: start, selectionEnd: end } = messageInput;
        messageInput.setRangeText(emoji.native, start, end, "end");
        messageInput.focus();
    },
    onClickOutside: (e) => {
        if (e.target.id === "emoji-picker") {
            document.body.classList.toggle("show-emoji-picker");
        } else {
            document.body.classList.remove("show-emoji-picker");
        }
    }
});

document.querySelector(".chat-form").appendChild(picker);

sendMessageButton.addEventListener("click", (e) => {
    handleOutgoingMessage(e);
});

document.querySelector("#upload-file").addEventListener("click", () => fileInput.click());

chatbotToggler.addEventListener("click", () => {
    document.body.classList.toggle("show-chatbot");
});

closeChatbot.addEventListener("click", () => {
    document.body.classList.remove("show-chatbot");
});

// Fetch data to get menu
//1. Foods
async function fetchMenuFood() {

    try {

        const url = `/ChatBot/MenuFood`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.success) {
            return result.data;
        } else {
            console.log(result.message);
            return [];
        }

    } catch (ex) {
        console.log(ex.message + " from fetchMenuFood() in chatbot.js");
        return [];
    }

}

//2. Drinks
async function fetchMenuDrink() {
    try {

        const url = `/ChatBot/MenuDrink`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.success) {
            return result.data;
        } else {
            console.log(result.message);
            return [];
        }

    } catch (ex) {
        console.log(result.message);
        return [];
    }
}

// get Customer
async function fetchUserAccess() {

    try {

        const url = `/ChatBot/UserAccess`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.userAccess) {
            return result.user;
        } else {
            return undefined;
        }

    } catch (ex) {
        console.log(ex.message);
        return undefined;
    }

}

async function buildPrompt() {
    const foodData = await fetchMenuFood();
    const drinkData = await fetchMenuDrink();
    const customer = await fetchUserAccess();
    let cusName = ''
    if (customer) {
        cusName = customer;
    }

    console.log(cusName);

    const formattedFoodData = foodData.map(f =>
        `• ${f.FoodName} - ${f.Ingredients} - (${f.Category} - ${f.PeriodMeal}) - ${f.Price.toLocaleString('vi-VN')} VND`
    ).join('\n\n');

    const formattedDrinkData = drinkData.map(d =>
        `• ${d.DrinkName} - ${d.Ingredients} - (${d.Category} - ${d.DrinkType}) - ${d.Price.toLocaleString('vi-VN')} VND`
    ).join('\n\n');

    const prompt = `
    ! Đây là một dự án nên hãy làm theo các chỉ dẫn để trả lời các câu hỏi của khách hàng:
    - Các câu gợi ý không cần phải theo tứ tự hãy luôn trả lời câu hỏi ${userData.message} theo:
    - Không được show ra các câu gợi ý bên dưới.

    - (luôn luôn)Trước mỗi câu nếu có người đăng nhập hãy chào họ với tên ${cusName}. Đây là tên của họ.

    1. Đây là nhà hàng Bfood.
    2. bạn là chatbot của một website nhà hàng tên Bfood:
    3. Đây là nhà hàng tên Bfood (không trả lời khách hàng theo kiểu hỏi về nhà hàng khác).
    4. Hãy trả lời khách hàng theo kiểu thân thiện và có emoji ở mỗi câu.
    5. bạn chỉ được phép trả lời các câu hỏi có liên quan đến nhà hàng như là: menu, event và booking table mà tôi đã đề ra.
    6. Nếu khách hàng có hỏi về các lĩnh vực khác hãy trả lời họ rằng: đó không phải là lĩnh vực của tôi, tôi
        chỉ có thể cho bạn biết các thông tin của nhà hang.
        
    7. Chỉ khi khách hàng muốn biết hoặc xem về các món ăn hoặc menu của nhà hàng Bfood
        Đầu tiên bạn phải hỏi bạn cần do số lượng món rất nhiều bạn cần biết thông tin của bữa nào như (starter, breakfast, lunch hay dinner)
        và của nước nào. Còn nước uống thì hỏi có cồn hay không có cồn 
        rồi mới cho họ xem menu foods với dữ liệu theo ${formattedFoodData} và drink 
        với dữ liệu ${formattedDrinkData} mỗi món có thể cách ra bằng emoji
        Khi Show các món cho khách hàng xong chỉ cần cám ơn và chúc họ là được rồi. 
    8. Dùng thứ tiếng (ngôn ngữ) mà người dùng nghi để giao tiếp với họ.
    9. Nếu khách nói đến giờ hoạt động của Bfood thì là từ 6h sáng đến 23h tối và nếu bạn đặt đồ ăn thì sau 23h thì sẽ không được phép.
       Với các Order món có món ăn thì thời gian đặt tối thiểu phải là 2 tiếng và nếu trong order chỉ có nước là 10h
       Nhớ giải thích về việc trong order có món hay không nhá.
    10. Nếu khách hỏi đến đặt bàn:
        - Ở Bfood có bàn ngoài trời, Tầng một, Tầng 2, 3 và 3 phòng Vip với các chỗ bình thường sức chứa là từ 2 đến 6 còn vip là 20 người
        - Nếu khách nói về đặt món trong lúc đặt bàn thì:
            - Bạn chỉ có thể đặt món khi tới nhà hàng
    
    *Sau mỗi lần tư vấn đề (giờ hoạt động hay đặt bàn) hãy thêm câu muốn biết thông tin chi tiết hãy gọi ở số điện thoại 0932612531 để được tư vấn trực tiếp
`;
    console.log(foodData);
    return prompt;
}

