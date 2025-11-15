document.addEventListener('DOMContentLoaded', function() {
    const aquarium = document.getElementById('aquarium');
    
    let fishCount = 0;
    let speedMultiplier = 1;
    let bubblesEnabled = true;
    
    // Biến quản lý âm thanh
    let soundEnabled = true;
    let backgroundMusic = null;
    let addSound = null;
    
    // Biến cho thợ lặn
    let diver = null;
    let oxygenLevel = 100;
    let isDiverUnderwater = false;
    let diverInterval = null;
    let oxygenDecreaseInterval = null;
    
    // Mảng lưu trữ rùa
    let turtles = [];
    
    // Tạo menu NGAY KHI LOAD TRANG
    createMenu();
    
    // Khởi tạo âm thanh
    function initSounds() {
        // Nhạc nền
        backgroundMusic = new Audio('sound/bg_music.mp3');
        backgroundMusic.loop = true;
        backgroundMusic.volume = 0.3;
        
        // Âm thanh thêm cá
        addSound = new Audio('sound/add_music.mp3');
        addSound.volume = 0.5;
    }
    
    // Hàm bật/tắt âm thanh
    function toggleSound() {
        soundEnabled = !soundEnabled;
        
        if (soundEnabled) {
            backgroundMusic.play().catch(e => console.log('Lỗi phát nhạc nền:', e));
        } else {
            backgroundMusic.pause();
            addSound.pause();
        }
        
        // Cập nhật text nút
        const soundButton = document.getElementById('toggleSound');
        if (soundButton) {
            soundButton.textContent = soundEnabled ? 'Tắt Âm Thanh' : 'Bật Âm Thanh';
        }
    }
    
    // Hàm phát âm thanh thêm cá
    function playAddSound() {
        if (soundEnabled && addSound) {
            addSound.currentTime = 0;
            addSound.play().catch(e => console.log('Lỗi phát âm thanh thêm cá:', e));
        }
    }
    
    // Hàm phát nhạc nền
    function playBackgroundMusic() {
        if (soundEnabled && backgroundMusic) {
            backgroundMusic.play().catch(e => console.log('Lỗi phát nhạc nền:', e));
        }
    }
    
    // Tạo Người thợ lặn
    function createDiver() {
        diver = document.createElement('div');
        diver.classList.add('diver');
        
        const diverImage = document.createElement('img');
        diverImage.src = 'images/diver.png';
        diverImage.alt = 'Thợ lặn';
        diverImage.classList.add('diver-image');
        
        diver.appendChild(diverImage);
        document.body.appendChild(diver);
        
        // BẮT ĐẦU TỪ TRÊN WEB (top) THAY VÌ DƯỚI
        diver.style.bottom = '-100px';
        diver.style.top = 'auto';
        
        // Tạo thanh oxygen
        createOxygenBar();
        
        // Bắt đầu chu kỳ lặn
        startDiverCycle();
    }
    
    // Tạo thanh oxygen
    function createOxygenBar() {
        const oxygenBar = document.createElement('div');
        oxygenBar.classList.add('oxygen-bar');
        
        oxygenBar.innerHTML = `
            <div class="oxygen-fill" id="oxygenFill"></div>
            <div class="oxygen-text" id="oxygenText">OXYGEN: 100%</div>
        `;
        
        document.body.appendChild(oxygenBar);
    }
    
    // Cập nhật thanh oxygen
    function updateOxygenBar() {
        const oxygenFill = document.getElementById('oxygenFill');
        const oxygenText = document.getElementById('oxygenText');
        
        if (oxygenFill && oxygenText) {
            oxygenFill.style.width = `${oxygenLevel}%`;
            oxygenText.textContent = `OXYGEN: ${Math.round(oxygenLevel)}%`;
            
            // Đổi màu khi oxygen thấp
            if (oxygenLevel < 30) {
                oxygenFill.style.background = 'linear-gradient(90deg, #ff4444, #ffaa00)';
            } else if (oxygenLevel < 60) {
                oxygenFill.style.background = 'linear-gradient(90deg, #ffaa00, #ffff00)';
            } else {
                oxygenFill.style.background = 'linear-gradient(90deg, #00ff88, #00ccff)';
            }
        }
    }
    
    // Bắt đầu chu kỳ lặn
    function startDiverCycle() {
        diverInterval = setInterval(() => {
            // CHỈ LẶN KHI OXYGEN ĐỦ VÀ KHÔNG Ở DƯỚI NƯỚC
            if (!isDiverUnderwater && oxygenLevel >= 50) {
                // Lặn xuống
                diveDown();
            }
        }, 10000);
    }
    
    // Lặn xuống
    function diveDown() {
        // KIỂM TRA OXYGEN TRƯỚC KHI LẶN
        if (oxygenLevel < 20) {
            return;
        }
        
        isDiverUnderwater = true;
        diver.style.bottom = '50%';
        
        // Bắt đầu giảm oxygen
        oxygenDecreaseInterval = setInterval(() => {
            oxygenLevel -= 2;
            updateOxygenBar();
            
            // Tạo bong bóng từ thợ lặn
            createDiverBubble();
            
            // Nếu oxygen quá thấp, phải ngoi lên
            if (oxygenLevel <= 5) {
                surface();
            }
        }, 1000);
        
        // Tự động ngoi lên sau 20-30 giây
        setTimeout(() => {
            if (isDiverUnderwater) {
                surface();
            }
        }, 20000 + Math.random() * 10000);
    }
    
    // Ngoi lên
    function surface() {
        // KIỂM TRA NẾU ĐANG Ở DƯỚI NƯỚC
        if (!isDiverUnderwater) return;
        
        isDiverUnderwater = false;
        clearInterval(oxygenDecreaseInterval);
        
        // NGOI LÊN HOÀN TOÀN (lên khỏi màn hình)
        diver.style.bottom = '-100px';
        
        // HIỆN THÔNG BÁO KHI HẾT OXYGEN
        if (oxygenLevel <= 10) {
            console.log('Thợ lặn ngoi lên vì hết oxygen!');
        }
        
        // Hồi phục oxygen
        const oxygenRecovery = setInterval(() => {
            oxygenLevel += 5;
            if (oxygenLevel >= 100) {
                oxygenLevel = 100;
                clearInterval(oxygenRecovery);
            }
            updateOxygenBar();
        }, 500);
    }
    
    // Tạo bong bóng từ thợ lặn
    function createDiverBubble() {
        if (!isDiverUnderwater) return;
        
        const bubble = document.createElement('div');
        bubble.classList.add('diver-bubble');
        
        const size = Math.random() * 15 + 8;
        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        
        // Vị trí quanh thợ lặn
        const diverRect = diver.getBoundingClientRect();
        const left = diverRect.left + Math.random() * 60;
        const top = diverRect.top + Math.random() * 40;
        
        bubble.style.left = `${left}px`;
        bubble.style.top = `${top}px`;
        
        document.body.appendChild(bubble);
        
        // Xóa bong bóng sau animation
        setTimeout(() => {
            if (bubble.parentNode) {
                bubble.parentNode.removeChild(bubble);
            }
        }, 3000);
    }
    
    // Tạo Rùa
    function createTurtle() {
        const turtle = document.createElement('div');
        turtle.classList.add('turtle');
        
        const turtleImage = document.createElement('img');
        turtleImage.src = 'images/turtle.png';
        turtleImage.alt = 'Rùa';
        turtleImage.classList.add('turtle-image');
        
        turtle.appendChild(turtleImage);
        const turtleId = `turtle-${Date.now()}`;
        turtle.id = turtleId;
        
        // KÍCH THƯỚC RÙA MỚI
        const turtleWidth = 200;
        const turtleHeight = 160;
        
        // Vị trí và hướng ban đầu
        const startX = Math.random() * (aquarium.offsetWidth - turtleWidth);
        const startY = Math.random() * (aquarium.offsetHeight - turtleHeight);
        let direction = Math.random() > 0.5 ? 1 : -1;
        
        turtle.style.left = `${startX}px`;
        turtle.style.top = `${startY}px`;
        turtle.style.transform = `scaleX(${direction})`;
        
        aquarium.appendChild(turtle);
        
        // Thêm vào mảng quản lý
        turtles.push(turtleId);
        
        // Tốc độ chậm hơn cá (40% so với cá)
        const speed = (Math.random() * 0.24 + 0.12) * speedMultiplier;
        
        // Hàm di chuyển rùa
        function moveTurtle() {
            if (!turtle.parentNode) return;
            
            let currentX = parseFloat(turtle.style.left);
            let currentY = parseFloat(turtle.style.top);
            
            // Di chuyển theo hướng
            currentX += speed * direction;
            
            // Kiểm tra va chạm viền
            if (currentX <= 0) {
                currentX = 0;
                direction = 1;
                turtle.style.transform = 'scaleX(1)';
            } else if (currentX >= aquarium.offsetWidth - turtleWidth) {
                currentX = aquarium.offsetWidth - turtleWidth;
                direction = -1;
                turtle.style.transform = 'scaleX(-1)';
            }
            
            // Di chuyển lên xuống rất chậm
            currentY += Math.sin(Date.now() / 2000) * 0.1;
            
            // Giữ trong hồ
            if (currentY < 0) currentY = 0;
            if (currentY > aquarium.offsetHeight - turtleHeight) currentY = aquarium.offsetHeight - turtleHeight;
            
            turtle.style.left = `${currentX}px`;
            turtle.style.top = `${currentY}px`;
            
            requestAnimationFrame(moveTurtle);
        }
        
        moveTurtle();
        return turtle;
    }
    
    // Xóa rùa
    function removeTurtle() {
        if (turtles.length > 0) {
            const lastTurtleId = turtles.pop();
            const lastTurtle = document.getElementById(lastTurtleId);
            if (lastTurtle) {
                lastTurtle.remove();
            }
        }
    }
    
    // Tạo bong bóng
    function createBubble() {
        if (!bubblesEnabled) return;
        
        const bubble = document.createElement('div');
        bubble.classList.add('bubble');
        
        const size = Math.random() * 20 + 5;
        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        
        const left = Math.random() * 100;
        bubble.style.left = `${left}%`;
        bubble.style.bottom = '0';
        
        aquarium.appendChild(bubble);
        
        setTimeout(() => {
            if (bubble.parentNode) {
                bubble.parentNode.removeChild(bubble);
            }
        }, 5000);
    }
    
    // Tạo cá mới
    function createFish() {
        const fish = document.createElement('div');
        fish.classList.add('fish');
        
        // Chọn ngẫu nhiên loại cá
        const fishTypes = ['blue_fish', 'gold_fish', 'shark'];
        const randomFish = fishTypes[Math.floor(Math.random() * fishTypes.length)];
        
        // Tạo hình ảnh cá
        const fishImage = document.createElement('img');
        fishImage.src = `images/${randomFish}.png`;
        fishImage.alt = `Cá ${randomFish}`;
        fishImage.classList.add('fish-image');
        
        fish.appendChild(fishImage);
        fish.id = `fish-${fishCount}`;
        fishCount++;
        
        // Xác định kích thước dựa trên loại cá
        let fishWidth, fishHeight;
        if (randomFish === 'shark') {
            fishWidth = 480; // TĂNG GẤP 3
            fishHeight = 240; // TĂNG GẤP 3
        } else {
            fishWidth = 120;
            fishHeight = 60;
        }
        
        // Vị trí và hướng ban đầu ngẫu nhiên
        const startX = Math.random() * (aquarium.offsetWidth - fishWidth);
        const startY = Math.random() * (aquarium.offsetHeight - fishHeight);
        let direction = Math.random() > 0.5 ? 1 : -1;
        
        fish.style.left = `${startX}px`;
        fish.style.top = `${startY}px`;
        fish.style.transform = `scaleX(${direction})`;
        
        aquarium.appendChild(fish);
        
        // Phát âm thanh khi thêm cá
        playAddSound();
        
        // Tốc độ di chuyển
        const speed = (Math.random() * 0.6 + 0.3) * speedMultiplier;
        
        // Hàm di chuyển cá
        function moveFish() {
            if (!fish.parentNode) return;
            
            let currentX = parseFloat(fish.style.left);
            let currentY = parseFloat(fish.style.top);
            
            // Di chuyển theo hướng
            currentX += speed * direction;
            
            // Kiểm tra va chạm viền
            if (currentX <= 0) {
                currentX = 0;
                direction = 1;
                fish.style.transform = 'scaleX(1)';
            } else if (currentX >= aquarium.offsetWidth - fishWidth) {
                currentX = aquarium.offsetWidth - fishWidth;
                direction = -1;
                fish.style.transform = 'scaleX(-1)';
            }
            
            // Di chuyển lên xuống
            currentY += Math.sin(Date.now() / 1000 + fishCount) * 0.2;
            
            // Giữ trong hồ
            if (currentY < 0) currentY = 0;
            if (currentY > aquarium.offsetHeight - fishHeight) currentY = aquarium.offsetHeight - fishHeight;
            
            fish.style.left = `${currentX}px`;
            fish.style.top = `${currentY}px`;
            
            requestAnimationFrame(moveFish);
        }
        
        moveFish();
    }
    
    // Hàm đổi hình nền
    function changeBackground() {
        const backgrounds = [
            'background_tank.png',
            'background_ocean1.jpg',
            'background_ocean2.jpg',
            'background_coral.jpg',
            'background_deepsea.jpg'
        ];
        
        // Lấy hình nền hiện tại
        const currentBg = document.body.style.backgroundImage;
        
        // Tìm index của hình nền hiện tại
        let currentIndex = 0;
        for (let i = 0; i < backgrounds.length; i++) {
            if (currentBg.includes(backgrounds[i])) {
                currentIndex = i;
                break;
            }
        }
        
        // Chuyển đến hình nền tiếp theo
        const nextIndex = (currentIndex + 1) % backgrounds.length;
        const nextBackground = backgrounds[nextIndex];
        
        // Đổi hình nền
        document.body.style.backgroundImage = `url('images/${nextBackground}')`;
        
        // Hiển thị thông báo
        showBackgroundNotification(`Đã đổi hình nền: ${nextBackground}`);
    }
    
    // Hàm hiển thị thông báo
    function showBackgroundNotification(message) {
        let notification = document.getElementById('backgroundNotification');
        if (!notification) {
            notification = document.createElement('div');
            notification.id = 'backgroundNotification';
            notification.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 15px 25px;
                border-radius: 8px;
                font-size: 16px;
                z-index: 100000;
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.2);
                opacity: 0;
                transition: opacity 0.3s ease;
            `;
            document.body.appendChild(notification);
        }
        
        notification.textContent = message;
        notification.style.opacity = '1';
        
        // Tự động ẩn sau 2 giây
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 2000);
    }
    
    // Tạo menu điều khiển
    function createMenu() {
        const menuButton = document.createElement('div');
        menuButton.classList.add('menu-button');
        menuButton.innerHTML = `
            <span></span>
            <span></span>
            <span></span>
        `;
        
        const menuContent = document.createElement('div');
        menuContent.classList.add('menu-content');
        menuContent.innerHTML = `
            <button id="addFish">Thêm Cá</button>
            <button id="removeFish">Bớt Cá</button>
            <button id="addTurtle">Thêm Rùa</button>
            <button id="removeTurtle">Bớt Rùa</button>
            <button id="speedUp">Tăng Tốc</button>
            <button id="speedDown">Giảm Tốc</button>
            <button id="toggleBubbles">Bật/Tắt Bong Bóng</button>
            <button id="changeBackground">Đổi Hình Nền</button>
            <button id="toggleSound">Tắt Âm Thanh</button>
        `;
        
        document.body.appendChild(menuButton);
        document.body.appendChild(menuContent);
        
        // Xử lý sự kiện toggle menu
        menuButton.addEventListener('click', function() {
            menuContent.classList.toggle('active');
        });
        
        // Đóng menu khi click ra ngoài hoặc click lại menu button
        document.addEventListener('click', function(event) {
            if (!menuContent.contains(event.target) && event.target !== menuButton) {
                menuContent.classList.remove('active');
            }
        });
        
        // Xử lý sự kiện nút thêm cá
        document.getElementById('addFish').addEventListener('click', function() {
            if (fishCount < 15) {
                createFish();
            } else {
                alert('Đã đạt số lượng cá tối đa (15 con)!');
            }
        });
        
        // Xử lý sự kiện nút bớt cá
        document.getElementById('removeFish').addEventListener('click', function() {
            if (fishCount > 0) {
                const lastFish = document.getElementById(`fish-${fishCount - 1}`);
                if (lastFish) {
                    lastFish.remove();
                    fishCount--;
                }
            }
        });
        
        // Xử lý sự kiện thêm rùa
        document.getElementById('addTurtle').addEventListener('click', function() {
            createTurtle();
        });
        
        // Xử lý sự kiện bớt rùa
        document.getElementById('removeTurtle').addEventListener('click', function() {
            removeTurtle();
        });
        
        // Xử lý sự kiện tăng tốc
        document.getElementById('speedUp').addEventListener('click', function() {
            if (speedMultiplier < 3) {
                speedMultiplier += 0.5;
            }
        });
        
        // Xử lý sự kiện giảm tốc
        document.getElementById('speedDown').addEventListener('click', function() {
            if (speedMultiplier > 0.5) {
                speedMultiplier -= 0.5;
            }
        });
        
        // Xử lý sự kiện bật/tắt bong bóng
        document.getElementById('toggleBubbles').addEventListener('click', function() {
            bubblesEnabled = !bubblesEnabled;
        });
        
        // Xử lý sự kiện đổi hình nền
        document.getElementById('changeBackground').addEventListener('click', function() {
            changeBackground();
        });
        
        // Xử lý sự kiện bật/tắt âm thanh
        document.getElementById('toggleSound').addEventListener('click', function() {
            toggleSound();
        });
    }
    
    // Khởi tạo âm thanh
    initSounds();
    
    // Tự động phát nhạc nền sau 1 giây
    setTimeout(() => {
        playBackgroundMusic();
    }, 1000);
    
    // Tạo bong bóng định kỳ
    setInterval(createBubble, 500);
    
    // Tạo 3 con cá ban đầu
    for (let i = 0; i < 3; i++) {
        createFish();
    }
    
    // Tạo thợ lặn ban đầu
    createDiver();
    
    // Tạo 1 con rùa ban đầu
    createTurtle();
});