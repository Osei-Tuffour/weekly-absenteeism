
const weekForm = document.getElementById('weekForm');
const form = document.getElementById('absenteeForm');
const tableBody = document.querySelector('#recordsTable tbody');
const viewWeekForm = document.getElementById('viewWeekForm');
const weekSelector = document.getElementById('weekSelector');

let allWeeks = JSON.parse(localStorage.getItem('allWeeks')) || [];
let currentWeekIndex = allWeeks.length - 1;
let records = [];
let weekDetails = {
  supervisor: '',
  department: '',
  groupNumber: '',
  weekStart: '',
  weekEnd: ''
};

function loadCurrentWeek() {
  if (currentWeekIndex >= 0 && allWeeks[currentWeekIndex]) {
    weekDetails = allWeeks[currentWeekIndex].weekDetails;
    records = allWeeks[currentWeekIndex].records;
    document.getElementById('supervisor').value = weekDetails.supervisor;
    document.getElementById('department').value = weekDetails.department || '';
    document.getElementById('groupNumber').value = weekDetails.groupNumber || '';
    document.getElementById('weekStart').value = weekDetails.weekStart;
    document.getElementById('weekEnd').value = weekDetails.weekEnd;
  } else {
    records = [];
    weekDetails = { supervisor: '', department: '', groupNumber: '', weekStart: '', weekEnd: '' };
  }
  displayRecords();
  populateWeekSelector();
}

window.onload = () => {
  loadCurrentWeek();
};

function populateWeekSelector() {
  weekSelector.innerHTML = '';
  allWeeks.forEach((week, idx) => {
    const label = `${week.weekDetails.weekStart} to ${week.weekDetails.weekEnd} (${week.weekDetails.supervisor})`;
    const option = document.createElement('option');
    option.value = idx;
    option.textContent = label;
    weekSelector.appendChild(option);
  });
  if (currentWeekIndex >= 0) weekSelector.value = currentWeekIndex;
}

weekForm.addEventListener('submit', e => {
  e.preventDefault();
  weekDetails = {
    supervisor: document.getElementById('supervisor').value.trim(),
    department: document.getElementById('department').value.trim(),
    groupNumber: document.getElementById('groupNumber').value.trim(),
    weekStart: document.getElementById('weekStart').value,
    weekEnd: document.getElementById('weekEnd').value
  };
  // Start a new week
  records = [];
  allWeeks.push({ weekDetails, records });
  currentWeekIndex = allWeeks.length - 1;
  localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
  loadCurrentWeek();
  alert('Week details saved!');
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const record = {
    employee: document.getElementById('employee').value.trim(),
    daysAbsent: document.getElementById('daysAbsent').value,
    remarks: document.getElementById('remarks').value.trim()
  };
  records.push(record);
  allWeeks[currentWeekIndex].records = records;
  localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
  displayRecords();
  form.reset();
});

viewWeekForm.addEventListener('submit', e => {
  e.preventDefault();
  currentWeekIndex = parseInt(weekSelector.value);
  loadCurrentWeek();
});

function displayRecords() {
  tableBody.innerHTML = '';
  records.forEach((rec, index) => {
    const row = `<tr>
      <td>${rec.employee}</td>
      <td>${rec.daysAbsent}</td>
      <td>${rec.remarks}</td>
      <td><button onclick="updateRecord(${index})" style="background:#28a745">Update</button></td>
      <td><button onclick="removeRecord(${index})" style="background:#dc3545">X</button></td>
    </tr>`;
    tableBody.innerHTML += row;
  });
}

// Update record logic
function updateRecord(index) {
  const rec = records[index];
  const newEmployee = prompt('Update Employee Name:', rec.employee);
  const newDaysAbsent = prompt('Update Number of Days Absent:', rec.daysAbsent);
  const newRemarks = prompt('Update Remarks:', rec.remarks);
  if (newEmployee && newDaysAbsent) {
    records[index] = {
      employee: newEmployee,
      daysAbsent: newDaysAbsent,
      remarks: newRemarks || ''
    };
    allWeeks[currentWeekIndex].records = records;
    localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
    displayRecords();
  }
}

function removeRecord(index) {
  records.splice(index, 1);
  allWeeks[currentWeekIndex].records = records;
  localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
  displayRecords();
}

async function generatePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('Weekly Absenteeism Report', 20, 20);
  doc.setFontSize(12);
  doc.text(`Supervisor: ${weekDetails.supervisor}`, 20, 30);
  doc.text(`Department: ${weekDetails.department || ''}`, 20, 40);
  doc.text(`Group Number: ${weekDetails.groupNumber || ''}`, 20, 50);
  doc.text(`Week Start: ${weekDetails.weekStart} | Week End: ${weekDetails.weekEnd}`, 20, 60);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 70);

  // Table header
  let y = 85;
  doc.setFontSize(11);
  doc.text('Employee', 20, y);
  doc.text('Days Absent', 70, y);
  doc.text('Remarks', 120, y);
  y += 8;
  doc.setLineWidth(0.5);
  doc.line(20, y, 190, y);
  y += 6;
  // Table rows
  records.forEach((rec) => {
    doc.text(rec.employee, 20, y);
    doc.text(rec.daysAbsent, 70, y);
    doc.text(rec.remarks, 120, y);
    y += 8;
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  });

  doc.save(`weekly_absenteeism_${Date.now()}.pdf`);
}

function clearData() {
  if (confirm('Are you sure you want to clear all records for the current week?')) {
    records = [];
    allWeeks[currentWeekIndex].records = records;
    localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
    displayRecords();
  }
}
