/**
 * ============================================================
 * สร้างแบบสอบถาม Phase-Based Patrol — สน.ปทุมวัน
 * Google Apps Script — รันครั้งเดียว ระบบสร้างฟอร์มให้อัตโนมัติ
 * ============================================================
 *
 * วิธีใช้:
 *  1. เปิด https://script.google.com/
 *  2. คลิก "New project" (โปรเจกต์ใหม่)
 *  3. ลบโค้ดเดิมทั้งหมด แล้ว Paste โค้ดนี้ลงไป
 *  4. คลิกปุ่ม ▶ Run  (หรือ Ctrl+Enter)
 *  5. อนุญาต Permission ที่ Google ขอ (ครั้งแรกเท่านั้น)
 *  6. คลิก "Execution log" ด้านล่าง → คัดลอก URL ของฟอร์ม
 *  7. แชร์ URL ให้เจ้าหน้าที่ตอบแบบสอบถามได้เลย
 * ============================================================
 */

function createPatrolSurvey() {

  // ── สร้าง Google Form ────────────────────────────────────────
  var form = FormApp.create('แบบสอบถาม: ประเมิน Phase-Based Patrol System — สน.ปทุมวัน');

  form.setDescription(
    'แบบสอบถามนี้ใช้เพื่อประเมิน "ระบบสายตรวจ Phase-Based Patrol" ของฝ่ายป้องกันปราบปราม สน.ปทุมวัน\n\n' +
    '✅ การตอบแบบสอบถามนี้ไม่ระบุตัวตน — ไม่มีการบันทึกชื่อ หรืออีเมลของผู้ตอบ\n' +
    '📋 กรุณาตอบตามความเป็นจริง เพื่อประโยชน์ในการพัฒนาระบบให้ดียิ่งขึ้น\n' +
    '⏱ ใช้เวลาประมาณ 5–8 นาที'
  );

  // ตั้งค่า: ไม่เก็บอีเมล (ไม่ระบุตัวตน)
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);

  // ── ส่วนที่ 1: ข้อมูลพื้นฐาน ──────────────────────────────
  form.addSectionHeaderItem()
    .setTitle('ส่วนที่ 1: ข้อมูลพื้นฐาน')
    .setHelpText('ข้อมูลนี้ใช้เพื่อจำแนกกลุ่มเท่านั้น ไม่สามารถระบุตัวตนผู้ตอบได้');

  form.addMultipleChoiceItem()
    .setTitle('ช่วงเวลาที่ประเมิน  (กรุณาระบุให้ตรงกับสัปดาห์ที่กำลังตอบ)')
    .setChoiceValues([
      'Week 0 — ก่อนเริ่มระบบ (Baseline)',
      'Week 1',
      'Week 2',
      'Week 3 — สิ้นรอบที่ 1',
      'Week 4',
      'Week 5',
      'Week 6 — สิ้นรอบที่ 2',
      'Week 7',
      'Week 8',
      'Week 9 — สิ้นรอบที่ 3',
      'Week 10',
      'Week 11',
      'Week 12 — สิ้นรอบที่ 4 (สรุปผลโครงการ)'
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('ชุดสายตรวจที่สังกัด')
    .setChoiceValues([
      'ชุดที่ 1',
      'ชุดที่ 2',
      'ชุดที่ 3',
      'ICP Team',
      'สวป. / รสวป. / ธุรการ'
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('ตำแหน่งในทีม')
    .setChoiceValues([
      'สารวัตร (สวป.)',
      'รองสารวัตร / เบอร์ 20',
      'Team Leader — P1 / TL',
      'P5  Mobile / Flex',
      'Senior — P2, P3 หรือ P4',
      'Junior — P6, P7, P8 หรือ P9',
      'ICP Team',
      'ธุรการ / สนับสนุน'
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('ประสบการณ์ทำงานในฝ่ายป้องกันปราบปราม')
    .setChoiceValues([
      'น้อยกว่า 1 ปี',
      '1–3 ปี',
      '3–5 ปี',
      'มากกว่า 5 ปี'
    ])
    .setRequired(true);

  // ── ส่วนที่ 2: ความพึงพอใจ ────────────────────────────────
  form.addSectionHeaderItem()
    .setTitle('ส่วนที่ 2: ความพึงพอใจในการปฏิบัติงาน')
    .setHelpText(
      'กรุณาให้คะแนน 1–5\n' +
      '1 = น้อยที่สุด / ไม่เห็นด้วยเลย\n' +
      '5 = มากที่สุด / เห็นด้วยอย่างยิ่ง'
    );

  var satisfactionQuestions = [
    'บทบาทและหน้าที่ของตนเองมีความชัดเจน ไม่คลุมเครือ',
    'ภาระงานและชั่วโมงทำงานมีความเหมาะสม ไม่เครียดหรือเหนื่อยเกินไป',
    'วงรอบ 3 สัปดาห์ (สายตรวจ → พัก/อบรม → ขบวนเสด็จ) มีความสมดุล',
    'การทำงานร่วมกันระหว่าง Senior และ Junior ในทีมเป็นไปได้ดี',
    'ระบบ Overlap Zone ในช่วงเปลี่ยนเวรช่วยลดช่องว่างได้จริง',
    'ความพึงพอใจโดยรวมต่อระบบ Phase-Based Patrol'
  ];

  satisfactionQuestions.forEach(function(q) {
    form.addScaleItem()
      .setTitle(q)
      .setBounds(1, 5)
      .setLabels('น้อยที่สุด', 'มากที่สุด')
      .setRequired(true);
  });

  // ── ส่วนที่ 3: ประสิทธิภาพ ──────────────────────────────────
  form.addSectionHeaderItem()
    .setTitle('ส่วนที่ 3: ประสิทธิภาพการปฏิบัติงาน')
    .setHelpText(
      'กรุณาให้คะแนน 1–5\n' +
      '1 = ไม่มีประสิทธิภาพเลย\n' +
      '5 = มีประสิทธิภาพมากที่สุด'
    );

  var efficiencyQuestions = [
    'การส่งต่อข้อมูลในช่วงเปลี่ยนเวร (Handover) มีความครบถ้วนและรวดเร็ว',
    'พื้นที่จุดเสี่ยง PCT Hot Spot ได้รับการดูแลอย่างครอบคลุมในแต่ละผลัด',
    'การสื่อสารตามสายการบังคับบัญชา (TL → สวป.) ชัดเจนและรวดเร็ว',
    'เวลาตอบสนองต่อเหตุอยู่ในระดับที่ยอมรับได้',
    'คู่มือและ SOP ที่ได้รับสามารถนำไปใช้ปฏิบัติได้จริงในสนาม'
  ];

  efficiencyQuestions.forEach(function(q) {
    form.addScaleItem()
      .setTitle(q)
      .setBounds(1, 5)
      .setLabels('ไม่มีประสิทธิภาพเลย', 'มีประสิทธิภาพมากที่สุด')
      .setRequired(true);
  });

  // ── ส่วนที่ 4: ผลลัพธ์ที่รับรู้ ─────────────────────────────
  form.addSectionHeaderItem()
    .setTitle('ส่วนที่ 4: ผลลัพธ์ที่รับรู้ได้')
    .setHelpText(
      'กรุณาให้คะแนนตามสิ่งที่คุณสังเกตหรือรู้สึกได้จริงในการปฏิบัติงาน\n' +
      '1 = ไม่เห็นด้วยเลย   5 = เห็นด้วยอย่างยิ่ง'
    );

  var effectivenessQuestions = [
    'รู้สึกว่าพื้นที่ในความรับผิดชอบมีความปลอดภัยมากขึ้นเมื่อเทียบกับก่อน',
    'รู้สึกว่าอาชญากรรมหรือเหตุร้ายในพื้นที่ PCT มีแนวโน้มลดลง',
    'ขวัญและกำลังใจในการปฏิบัติงานของเจ้าหน้าที่โดยรวมดีขึ้น',
    'ระบบ Phase-Based Patrol ควรนำมาใช้ต่อเนื่องในระยะยาว'
  ];

  effectivenessQuestions.forEach(function(q) {
    form.addScaleItem()
      .setTitle(q)
      .setBounds(1, 5)
      .setLabels('ไม่เห็นด้วยเลย', 'เห็นด้วยอย่างยิ่ง')
      .setRequired(true);
  });

  // ── ส่วนที่ 5: เปรียบเทียบก่อน-หลัง ─────────────────────────
  form.addSectionHeaderItem()
    .setTitle('ส่วนที่ 5: การเปรียบเทียบกับก่อนใช้ระบบ')
    .setHelpText('⚠ หากตอบ "Week 0 — ก่อนเริ่มระบบ" ข้ามส่วนนี้ได้เลย');

  form.addMultipleChoiceItem()
    .setTitle('เมื่อเทียบกับก่อนใช้ระบบ Phase-Based Patrol ภาพรวมการปฏิบัติงานเป็นอย่างไร?')
    .setChoiceValues([
      'ดีขึ้นมาก  (Much better)',
      'ดีขึ้น  (Better)',
      'เท่าเดิม  (Same)',
      'แย่ลง  (Worse)',
      'แย่ลงมาก  (Much worse)',
      'ยังไม่สามารถประเมินได้  (Too early to tell)'
    ])
    .setRequired(false);

  form.addScaleItem()
    .setTitle('คะแนนความพึงพอใจโดยรวมของคุณต่อระบบนี้  (0 = แย่ที่สุด  /  10 = ดีที่สุด)')
    .setBounds(0, 10)
    .setLabels('แย่ที่สุด', 'ดีที่สุด')
    .setRequired(false);

  // ── ส่วนที่ 6: ข้อเสนอแนะ ────────────────────────────────────
  form.addSectionHeaderItem()
    .setTitle('ส่วนที่ 6: ข้อเสนอแนะ  (ไม่บังคับ)')
    .setHelpText('ข้อเสนอแนะทุกข้อจะถูกรวบรวมและนำเสนอต่อทีมออกแบบระบบ');

  form.addParagraphTextItem()
    .setTitle('สิ่งที่ดีที่สุดของระบบ Phase-Based Patrol ที่คุณสังเกตได้คืออะไร?')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('สิ่งที่ควรปรับปรุงหรือเปลี่ยนแปลงมากที่สุดคืออะไร?')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('ข้อเสนอแนะเพิ่มเติมสำหรับทีมบริหารและผู้ออกแบบระบบ')
    .setRequired(false);

  // ── ข้อความขอบคุณ ─────────────────────────────────────────────
  form.setConfirmationMessage(
    'ขอบคุณสำหรับการตอบแบบสอบถาม 🙏\n' +
    'ข้อมูลของคุณมีคุณค่าต่อการพัฒนาระบบสายตรวจ สน.ปทุมวัน อย่างยิ่ง\n' +
    'ผลการประเมินจะนำเสนอในการประชุมทบทวนประจำรอบ 3 สัปดาห์'
  );

  // ── สร้าง Spreadsheet เก็บผลตอบกลับ ─────────────────────────
  var ss = SpreadsheetApp.create('ผลแบบสอบถาม Phase-Based Patrol — สน.ปทุมวัน');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  // ── แสดงลิงก์ใน Execution Log ────────────────────────────────
  var formUrl       = form.getPublishedUrl();
  var formEditUrl   = form.getEditUrl();
  var spreadsheetUrl = ss.getUrl();

  Logger.log('============================================================');
  Logger.log('✅  สร้างแบบสอบถามสำเร็จ!');
  Logger.log('============================================================');
  Logger.log('🔗  แชร์ให้เจ้าหน้าที่ตอบ:');
  Logger.log('    ' + formUrl);
  Logger.log('');
  Logger.log('✏️   แก้ไขฟอร์ม (สำหรับผู้ดูแล):');
  Logger.log('    ' + formEditUrl);
  Logger.log('');
  Logger.log('📊  Spreadsheet เก็บผลตอบกลับ:');
  Logger.log('    ' + spreadsheetUrl);
  Logger.log('============================================================');
}
