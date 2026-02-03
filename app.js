// Array to store all sleep duration data after form submission
let sleepData = [];
// Counter to track how many day entries are currently displayed
let dayCount = 4;
// Function to switch between different pages of the application
function showPage(pageId) {
    let pages = document.querySelectorAll('.page');
    for (let i = 0; i < pages.length; i = i + 1) {
        pages[i].classList.remove('active');
    }
    document.getElementById(pageId).classList.add('active');
}
// Function to calculate sleep duration from sleep time to wake time
function calculateDuration(sleepTime, wakeTime) {
    let sleep = new Date('2000-01-01 ' + sleepTime);
    let wake = new Date('2000-01-01 ' + wakeTime);
    // If wake time is earlier than sleep time, it means overnight sleep
    if (wake < sleep) {
        wake = new Date('2000-01-02 ' + wakeTime);
    }
    let diff = wake - sleep;
    let hours = Math.floor(diff / 3600000);
    let minutes = Math.floor((diff % 3600000) / 60000);
    let totalMinutes = hours * 60 + minutes;
    return {
        hours: hours,
        minutes: minutes,
        totalMinutes: totalMinutes,
        display: hours + ' Hours ' + minutes + ' Minutes'
    };
}

// Function to automatically update the duration field when sleep or wake times change
function updateDuration(dayNum) {
    let sleepInput = document.getElementById('sleep' + dayNum);
    let wakeInput = document.getElementById('wake' + dayNum);
    let durationInput = document.getElementById('duration' + dayNum);
    if (sleepInput.value && wakeInput.value) {
        let duration = calculateDuration(sleepInput.value, wakeInput.value);
        durationInput.value = duration.display;
    }
}
// Function to remove a dynamically added day entry
function removeDay(button) {
    button.closest('.day-entry').remove();
    dayCount = dayCount - 1;
}
// Function to attach event listeners to time inputs 
function attachTimeListeners(sleepInput, wakeInput, dayNumber) {
    sleepInput.addEventListener('click', function() {
        this.setAttribute('data-touched', 'true');
        this.classList.remove('default-value');
    });
    sleepInput.addEventListener('change', function() {
        this.setAttribute('data-touched', 'true');
        this.classList.remove('default-value');
        updateDuration(dayNumber);
    });
    sleepInput.addEventListener('blur', function() {
        updateDuration(dayNumber);
    });
    wakeInput.addEventListener('click', function() {
        this.setAttribute('data-touched', 'true');
        this.classList.remove('default-value');
    });
    wakeInput.addEventListener('change', function() {
        this.setAttribute('data-touched', 'true');
        this.classList.remove('default-value');
        updateDuration(dayNumber);
    });
    wakeInput.addEventListener('blur', function() {
        updateDuration(dayNumber);
    });
}
// Function to dynamically add a new day entry to the form
function addDay() {
    if (dayCount >= 7) {
        showError('Maximum limit of 7 days reached!');
        return;
    }
    dayCount++;
    let newDay = document.createElement('div');
    newDay.className = 'day-entry';
    newDay.innerHTML = '<div class="day-header">' +
        '<label class="day-label">Day ' + dayCount + '</label>' +
        '<button type="button" class="remove-day-btn" onclick="removeDay(this)">Remove</button>' +
        '</div>' +
        '<div class="entry-fields">' +
        '<div class="field-group">' +
        '<label>Sleep Time <span class="required">*</span></label>' +
        '<input type="time" id="sleep' + dayCount + '" required step="60" value="00:00" class="default-value" data-touched="false">' +
        '</div>' +
        '<div class="field-group">' +
        '<label>Wake Up Time <span class="required">*</span></label>' +
        '<input type="time" id="wake' + dayCount + '" required step="60" value="00:00" class="default-value" data-touched="false">' +
        '</div>' +
        '<div class="field-group">' +
        '<label>Total Duration</label>' +
        '<input type="text" id="duration' + dayCount + '" readonly>' +
        '</div>' +
        '</div>';
    document.getElementById('additionalDays').appendChild(newDay);
    let sleepInput = document.getElementById('sleep' + dayCount);
    let wakeInput = document.getElementById('wake' + dayCount);
    attachTimeListeners(sleepInput, wakeInput, dayCount);
}
// Function to display error messages on the page 
function showError(message) {
    let errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
    setTimeout(function() {
        errorDiv.classList.remove('show');
    }, 3000);
}
// Function to draw the sleep duration chart on canvas
function drawChart(data) {
    let canvas = document.getElementById('sleepChart');
    let ctx = canvas.getContext('2d');
    canvas.width = 800;
    canvas.height = 300;
    ctx.clearRect(0, 0, 800, 300);
    // Draw color key for sleep quality
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4834df';
    ctx.fillRect(10, 80, 12, 12);
    ctx.fillStyle = '#4a4a5e';
    ctx.fillText('Above Average (>8 hrs)', 28, 90);
    ctx.fillStyle = '#26de81';
    ctx.fillRect(10, 102, 12, 12);
    ctx.fillStyle = '#4a4a5e';
    ctx.fillText('Good Sleep (7-8 hrs)', 28, 112);
    ctx.fillStyle = '#ffa502';
    ctx.fillRect(10, 124, 12, 12);
    ctx.fillStyle = '#4a4a5e';
    ctx.fillText('Below Average (5-7 hrs)', 28, 134);
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(10, 146, 12, 12);
    ctx.fillStyle = '#4a4a5e';
    ctx.fillText('Much Below (<5 hrs)', 28, 156);
    // Find maximum hours and calculate scale
    let maxHours = 10;
    for (let i = 0; i < data.length; i = i + 1) {
        let hours = data[i].totalMinutes / 60;
        if (hours > maxHours) {
            maxHours = hours;
        }
    }
    let scale = 180 / maxHours;
    // Draw Y-axis labels
    ctx.fillStyle = '#6a6a7e';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 10; i = i + 1) {
        let y = 240 - (i * 18);
        ctx.fillText(i + 'h', 190, y + 4);
    }
    // Draw chart axes
    ctx.strokeStyle = '#4a4a5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(200, 60);
    ctx.lineTo(200, 240);
    ctx.lineTo(740, 240);
    ctx.stroke();
    // Draw axis labels
    ctx.fillStyle = '#4a4a5e';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Days', 470, 285);
    ctx.save();
    ctx.translate(170, 150);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Hours', 0, 0);
    ctx.restore();
    let spacing = 540 / (data.length + 1);
    // Draw connecting line between data points
    ctx.strokeStyle = '#9b9bde';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < data.length; i = i + 1) {
        let x = 200 + spacing * (i + 1);
        let hours = data[i].totalMinutes / 60;
        let y = 240 - (hours * scale);
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.stroke();
    // Draw data points
    for (let i = 0; i < data.length; i = i + 1) {
        let x = 200 + spacing * (i + 1);
        let hours = data[i].totalMinutes / 60;
        let y = 240 - (hours * scale);
        let color;
        if (hours > 8) {
            color = '#4834df';
        } else if (hours >= 7) {
            color = '#26de81';
        } else if (hours >= 5) {
            color = '#ffa502';
        } else {
            color = '#ff6b6b';
        }
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#4a4a5e';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Day ' + (i + 1), x, 260);
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(hours.toFixed(1) + 'h', x, y - 12);
    }
}
// Function to calculate statistics and display the results page
function displayResults() {
    let totalMinutes = 0;
    for (let i = 0; i < sleepData.length; i = i + 1) {
        totalMinutes = totalMinutes + sleepData[i].totalMinutes;
    }
    let avgMinutes = totalMinutes / sleepData.length;
    let avgHours = Math.floor(avgMinutes / 60);
    let avgMins = Math.floor(avgMinutes % 60);
    document.getElementById('avgDuration').textContent = avgHours + ' Hours ' + avgMins + ' Minutes';
    let bestIndex = 0;
    for (let i = 1; i < sleepData.length; i = i + 1) {
        if (sleepData[i].totalMinutes > sleepData[bestIndex].totalMinutes) {
            bestIndex = i;
        }
    }
    document.getElementById('bestNight').textContent = 'Day ' + (bestIndex + 1);
    let worstIndex = 0;
    for (let i = 1; i < sleepData.length; i = i + 1) {
        if (sleepData[i].totalMinutes < sleepData[worstIndex].totalMinutes) {
            worstIndex = i;
        }
    }
    document.getElementById('worstNight').textContent = 'Day ' + (worstIndex + 1);
    setTimeout(function() {
        drawChart(sleepData);
    }, 100);
}
// Wait for HTML document to load before setting up event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Start button - navigates from welcome page to input page
    document.getElementById('startBtn').addEventListener('click', function() {
        showPage('userPage');
    });
    // Logo clicks - return to home page from anywhere
    let logos = document.querySelectorAll('.logo');
    for (let i = 0; i < logos.length; i = i + 1) {
        logos[i].addEventListener('click', function() {
            showPage('startPage');
        });
    }
    // Add day button - creates new day entry
    document.getElementById('addDayBtn').addEventListener('click', addDay);
    // Time input listeners - auto-calculate duration when times change
    for (let i = 1; i <= 4; i = i + 1) {
        let sleepInput = document.getElementById('sleep' + i);
        let wakeInput = document.getElementById('wake' + i);
        attachTimeListeners(sleepInput, wakeInput, i);
    }
    // Form submission - collect data and show results
    document.getElementById('sleepForm').addEventListener('submit', function(e) {
        e.preventDefault();
        // Validate that all days have been touched by user
        for (let i = 1; i <= dayCount; i = i + 1) {
            let sleepInput = document.getElementById('sleep' + i);
            let wakeInput = document.getElementById('wake' + i);
            if (sleepInput && wakeInput) {
                if (sleepInput.getAttribute('data-touched') !== 'true' || wakeInput.getAttribute('data-touched') !== 'true') {
                    showError('Please fill in all ' + dayCount + ' days before submitting.');
                    return;
                }
            }
        }
        sleepData = [];
        // Loop through all day entries and collect the data
        for (let i = 1; i <= dayCount; i = i + 1) {
            let sleepInput = document.getElementById('sleep' + i);
            let wakeInput = document.getElementById('wake' + i);
            if (sleepInput && wakeInput && sleepInput.getAttribute('data-touched') === 'true' && wakeInput.getAttribute('data-touched') === 'true') {
                let sleepTime = sleepInput.value;
                let wakeTime = wakeInput.value;
                if (sleepTime && wakeTime) {
                    let duration = calculateDuration(sleepTime, wakeTime);
                    sleepData.push(duration);
                }
            }
        }
        displayResults();
        showPage('resultsPage');
    });
    // Go back button - return to input page from results
    document.getElementById('goBackBtn').addEventListener('click', function() {
        showPage('userPage');
    });
});