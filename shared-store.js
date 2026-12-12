/**
 * 广西华侨学校毕业生实习安全护航平台 — 统一数据管理层 (Single Source of Truth v3)
 * ---------------------------------------------------------------------
 * 覆盖完整 4 大管理域：
 * 1. 组织与人员主数据：orgColleges / orgClasses / staffAccounts(RBAC) / students(白名单)
 * 2. 业务执行域：internships 准入审核 / checkins / leaves / alerts / rollCall / visits
 * 3. 字段与规则配置域：ruleSchemes(多套考勤方案) / dynamicFields(动态采集字段) / riskPolicy / systemConfig
 * 4. 治理与输出域：eduMapping / auditLogs(Append-Only)
 */
(function (global) {
  const STORAGE_KEY = 'CIG_PLATFORM_STORE_V7_GXHQXX_PRO';
  const CHANNEL_NAME = 'cig_platform_sync_v7_gxhqxx_pro';

  const COLLEGES = {
    all: { id: 'all', name: '全校总览', short: '全校', baseTotal: 1248, baseOnboarded: 1196 },
    cs:  { id: 'cs',  name: '信息专业科', short: '信息专业科', baseTotal: 412, baseOnboarded: 398 },
    ee:  { id: 'ee',  name: '外语专业科', short: '外语专业科', baseTotal: 316, baseOnboarded: 302 },
    em:  { id: 'em',  name: '商务专业科', short: '商务专业科', baseTotal: 294, baseOnboarded: 280 },
    me:  { id: 'me',  name: '汽车与智能制造部', short: '汽修智造部', baseTotal: 226, baseOnboarded: 216 }
  };

  const CITIES_META = [
    { name: '南宁', province: '广西', adcode: '450107', lon: 108.37, lat: 22.82, baseCount: 220,
      enterprises: 50, checkRate: 98.4, weather: null, isHQ: true, showLabel: true, lx: -12, ly: 4, anchor: 'end' },
    { name: '凭祥', province: '广西', adcode: '451481', lon: 106.76, lat: 22.10, baseCount: 28, enterprises: 6, checkRate: 99.1, weather: null, showLabel: false },
    { name: '深圳', province: '广东', adcode: '440305', lon: 114.06, lat: 22.54, baseCount: 216, enterprises: 46, checkRate: 97.3, weather: '台风橙色预警', showLabel: true, lx: 10, ly: 14, anchor: 'start' },
    { name: '广州', province: '广东', adcode: '440113', lon: 113.26, lat: 23.13, baseCount: 164, enterprises: 34, checkRate: 94.2, weather: '台风黄色预警', showLabel: true, lx: -12, ly: 4, anchor: 'end' },
    { name: '柳州', province: '广西', adcode: '450202', lon: 109.43, lat: 24.33, baseCount: 86,  enterprises: 22, checkRate: 97.8, weather: null, showLabel: true, lx: -10, ly: -6, anchor: 'end' },
    { name: '杭州', province: '浙江', adcode: '330108', lon: 120.15, lat: 30.28, baseCount: 118, enterprises: 28, checkRate: 98.2, weather: null, showLabel: true, lx: 11, ly: 14, anchor: 'start' },
    { name: '上海', province: '上海', adcode: '310115', lon: 121.47, lat: 31.23, baseCount: 98,  enterprises: 24, checkRate: 97.4, weather: null, showLabel: true, lx: 13, ly: -4, anchor: 'start' },
    { name: '北京', province: '北京', adcode: '110108', lon: 116.40, lat: 39.90, baseCount: 74,  enterprises: 19, checkRate: 97.5, weather: null, showLabel: true, lx: 11, ly: -5, anchor: 'start' },
    { name: '苏州', province: '江苏', adcode: '320506', lon: 120.58, lat: 31.30, baseCount: 62,  enterprises: 16, checkRate: 93.8, weather: null, showLabel: false },
    { name: '成都', province: '四川', adcode: '510109', lon: 104.07, lat: 30.67, baseCount: 52,  enterprises: 14, checkRate: 96.1, weather: null, showLabel: true, lx: -10, ly: 4, anchor: 'end' },
    { name: '厦门', province: '福建', adcode: '350203', lon: 118.09, lat: 24.48, baseCount: 44,  enterprises: 11, checkRate: 94.7, weather: '台风橙色预警', showLabel: true, lx: 12, ly: 4, anchor: 'start' },
    { name: '武汉', province: '湖北', adcode: '420111', lon: 114.31, lat: 30.59, baseCount: 38,  enterprises: 10, checkRate: 96.4, weather: null, showLabel: false },
    { name: '南京', province: '江苏', adcode: '320115', lon: 118.80, lat: 32.06, baseCount: 24,  enterprises: 8,  checkRate: 96.8, weather: null, showLabel: false },
    { name: '重庆', province: '重庆', adcode: '500112', lon: 106.55, lat: 29.56, baseCount: 14,  enterprises: 5,  checkRate: 95.5, weather: null, showLabel: false },
    { name: '长沙', province: '湖南', adcode: '430104', lon: 112.94, lat: 28.23, baseCount: 10,  enterprises: 4,  checkRate: 96.0, weather: null, showLabel: false }
  ];

  const CLASSES_META = [
    { id: 'cs2201', name: '计算机网络2401班', major: '计算机网络技术', college: 'cs', grade: '2026届', counselor: '李明华', total: 42, rate: 99.2, missingToday: 0, ruleSchemeId: 'scheme_default' },
    { id: 'cs2202', name: '人工智能技术2402班', major: '人工智能技术与应用', college: 'cs', grade: '2026届', counselor: '李明华', total: 44, rate: 95.5, missingToday: 2, ruleSchemeId: 'scheme_default' },
    { id: 'cs2203', name: '动漫与游戏2401班', major: '动漫与游戏制作', college: 'cs', grade: '2026届', counselor: '张文博', total: 38, rate: 98.6, missingToday: 1, ruleSchemeId: 'scheme_default' },
    { id: 'ee2201', name: '商务越南语2401班', major: '商务越南语', college: 'ee', grade: '2026届', counselor: '王海涛', total: 41, rate: 90.2, missingToday: 4, ruleSchemeId: 'scheme_default' },
    { id: 'ee2202', name: '商务泰语2402班', major: '商务泰语', college: 'ee', grade: '2026届', counselor: '王海涛', total: 39, rate: 92.8, missingToday: 3, ruleSchemeId: 'scheme_default' },
    { id: 'ee2203', name: '旅游服务管理2401班', major: '旅游服务管理', college: 'ee', grade: '2026届', counselor: '陈雅楠', total: 40, rate: 97.9, missingToday: 1, ruleSchemeId: 'scheme_default' },
    { id: 'em2201', name: '电子商务2401班', major: '电子商务', college: 'em', grade: '2026届', counselor: '刘思思', total: 45, rate: 98.4, missingToday: 1, ruleSchemeId: 'scheme_twoslot' },
    { id: 'em2202', name: '会计事务2402班', major: '会计事务', college: 'em', grade: '2026届', counselor: '刘思思', total: 43, rate: 97.6, missingToday: 1, ruleSchemeId: 'scheme_twoslot' },
    { id: 'em2203', name: '西餐烹饪2403班', major: '西餐烹饪', college: 'em', grade: '2026届', counselor: '赵建国', total: 40, rate: 91.5, missingToday: 4, ruleSchemeId: 'scheme_twoslot' },
    { id: 'me2201', name: '新能源汽车2401班', major: '新能源汽车运用与维修', college: 'me', grade: '2026届', counselor: '周志强', total: 38, rate: 97.4, missingToday: 1, ruleSchemeId: 'scheme_default' },
    { id: 'me2202', name: '工业机器人2402班', major: '工业机器人技术应用', college: 'me', grade: '2026届', counselor: '周志强', total: 36, rate: 89.4, missingToday: 5, ruleSchemeId: 'scheme_default' },
    { id: 'me2203', name: '无人机操控2401班', major: '无人机操控与维护', college: 'me', grade: '2026届', counselor: '孙晓东', total: 37, rate: 93.1, missingToday: 3, ruleSchemeId: 'scheme_default' }
  ];

  const DISASTER_PRESETS = {
    typhoon: {
      id: 'typhoon', short: '台风橙色预警', title: '华南沿海台风橙色预警 · 定向报平安',
      cities: ['深圳', '广州', '厦门'],
      template: '【侨校应急点名】气象台发布台风橙色预警，请深圳、广州、厦门实习同学立即留在安全室内，点击下方“1秒报平安”确认安全状态。'
    },
    rainstorm: {
      id: 'rainstorm', short: '暴雨红色预警', title: '华中地区暴雨红色预警 · 定向报平安',
      cities: ['郑州', '武汉'],
      template: '【侨校应急点名】当地发布暴雨红色预警，通勤请注意避开低洼积水路段，并立即点击“1秒报平安”反馈安全状态。'
    },
    quake: {
      id: 'quake', short: '地震应急响应', title: '川渝地区突发地震 · 定向报平安',
      cities: ['成都', '重庆'],
      template: '【侨校应急点名】监测到周边区域发生有感地震，请川渝实习同学优先避险，确认安全后立即点击“1秒报平安”；遇险请点红色 SOS！'
    }
  };

  function nowHM() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  function nowFull() { return `2026-12-11 ${nowHM()}`; }
  function maskPhone(p) { return p && p.length >= 7 ? p.slice(0, 3) + '****' + p.slice(-4) : '138****0000'; }
  function maskAddr(a) { return a && a.length > 10 ? a.slice(0, 9) + '******' + a.slice(-2) : '******'; }

  function buildSeedStudents() {
    const heroes = [
      {
        id: '2022040105', name: '张明远', college: 'cs', classId: 'cs2201', className: '计算机网络2401班', counselor: '李明华',
        whitelistBound: true, city: '深圳', province: '广东', adcode: '440305',
        enterprise: '腾讯科技（深圳）有限公司', creditCode: '91440300708461136T', unitNatureCode: '310-民营科技企业', role: '前端研发实习生',
        auditStatus: 'approved', riskReasons: [],
        phone: '13871294501', parentName: '张建军（父亲）', parentPhone: '13971028394', friendName: '赵宇航（同班）', friendPhone: '18871429305',
        rentAddr: '广东省深圳市南山区粤海街道深南花园C栋704',
        customValues: { mentor_name: '陈工', salary_band: '6000-8000元/月', retention_intent: '有转正意向' },
        slots: { s9: 'ok', s12: 'ok', s18: 'miss' }, safety: 'safe', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-06-30',
        gps: '22.5401°N, 113.9345°E', checkAddr: '深圳市南山区深南大道10000号科技园', distanceMeters: 120,
        log: '上午完成小程序端水印压缩模块边界测试，单张照片稳定压缩在 230KB 以内。',
        photoScene: 'office', photoSize: '231KB', photoTime: '2026-12-11 08:54:12', attendanceRate: 99.2, weekendSafeDone: false
      },
      {
        id: '2022040218', name: '陈思远', college: 'cs', classId: 'cs2202', className: '人工智能技术2402班', counselor: '李明华',
        whitelistBound: true, city: '广州', province: '广东', adcode: '440113',
        enterprise: '某异常中介人力咨询科技园', creditCode: '91440101MA9W3K821X', unitNatureCode: '390-其他企业', role: '技术支持实习生',
        auditStatus: 'leader_review', riskReasons: ['命中敏感行业词：异常中介'],
        phone: '13829104821', parentName: '陈建明（父亲）', parentPhone: '13971284091', friendName: '林凯（室友）', friendPhone: '15827319044',
        rentAddr: '广东省广州市番禺区南村镇兴业大道88号3栋402',
        customValues: { mentor_name: '待核实', salary_band: '面议', retention_intent: '观望中' },
        slots: { s9: 'ok', s12: 'ok', s18: 'warn' }, safety: 'red', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-05-31',
        gps: '23.0124°N, 113.3842°E', checkAddr: '广州市番禺区某封闭厂区西门', distanceMeters: 14200,
        log: '今日整理机房设备清单并协助接待参观，一切顺利。',
        photoScene: 'warehouse', photoSize: '234KB', photoTime: '2026-12-11 14:22:08', attendanceRate: 94.2, weekendSafeDone: false
      },
      {
        id: '2022060109', name: '周子涵', college: 'ee', classId: 'ee2201', className: '商务越南语2401班', counselor: '王海涛',
        whitelistBound: true, city: '广州', province: '广东', adcode: '440111',
        enterprise: '粤海微电子科技有限公司', creditCode: '91440101MA59Q8273K', unitNatureCode: '310-民营科技企业', role: '硬件测试助理',
        auditStatus: 'approved', riskReasons: [],
        phone: '13688429103', parentName: '周国华（父亲）', parentPhone: '13807162543', friendName: '许晨（同班）', friendPhone: '18627091128',
        rentAddr: '广东省广州市白云区嘉禾望岗润发公寓B座612', customValues: {},
        slots: { s9: 'miss', s12: 'miss', s18: 'miss' }, safety: 'red', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-06-15',
        gps: '23.2248°N, 113.2891°E', checkAddr: '最后已知：广州市白云区嘉禾望岗（72小时前）', distanceMeters: 0,
        log: '（连续3个工作日无打卡与日志提交，已触发72小时失联红线告警）',
        photoScene: 'lab', photoSize: '248KB', photoTime: '2026-12-08 09:04:19', attendanceRate: 78.5, weekendSafeDone: false
      },
      {
        id: '2022080315', name: '林晓雨', college: 'em', classId: 'em2203', className: '西餐烹饪2403班', counselor: '赵建国',
        whitelistBound: true, city: '厦门', province: '福建', adcode: '350203',
        enterprise: '海晟跨境电商服务有限公司', creditCode: '91350203MA34N9128B', unitNatureCode: '310-民营企业', role: '运营专员实习生',
        auditStatus: 'approved', riskReasons: [],
        phone: '15926483017', parentName: '林梅（母亲）', parentPhone: '13554298710', friendName: '周悦（同班）', friendPhone: '13797024415',
        rentAddr: '福建省厦门市思明区莲前西路锦绣花园5号楼901', customValues: {},
        slots: { s9: 'ok', s12: 'ok', s18: 'warn' }, safety: 'red', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-06-30',
        gps: '24.4795°N, 118.1102°E', checkAddr: '厦门市思明区软件园一期C座大厅', distanceMeters: 80,
        log: '【SOS附言】对方以入职培训贷为由试图扣押身份证，目前我已在楼下安全区域，请求老师协助！',
        photoScene: 'office', photoSize: '219KB', photoTime: '2026-12-11 16:40:11', attendanceRate: 96.0, weekendSafeDone: false
      },
      {
        id: '2022040127', name: '赵宇航', college: 'cs', classId: 'cs2201', className: '计算机网络2401班', counselor: '李明华',
        whitelistBound: true, city: '杭州', province: '浙江', adcode: '330108',
        enterprise: '云帆数字科技（杭州）有限公司', creditCode: '91330108MA2GL5901N', unitNatureCode: '310-民营科技企业', role: 'Java研发实习生',
        auditStatus: 'approved', riskReasons: [],
        phone: '18871429305', parentName: '赵志远（父亲）', parentPhone: '13986140295', friendName: '张明远（同班）', friendPhone: '13871294501',
        rentAddr: '浙江省杭州市滨江区江南豪园12栋304', customValues: {},
        slots: { s9: 'warn', s12: 'miss', s18: 'miss' }, safety: 'orange', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-06-30',
        gps: '28.1492°N, 111.2104°E', checkAddr: '省外非报备县域（距杭州 846km）', distanceMeters: 846000,
        log: '今日上午在外部出差临时打卡（未提前提交跨省外勤报备单）。',
        photoScene: 'office', photoSize: '251KB', photoTime: '2026-12-11 09:18:45', attendanceRate: 93.4, weekendSafeDone: false
      },
      {
        id: '2022100211', name: '吴佳琪', college: 'me', classId: 'me2202', className: '工业机器人2402班', counselor: '周志强',
        whitelistBound: true, city: '苏州', province: '江苏', adcode: '320506',
        enterprise: '精工智造装备（苏州）股份有限公司', creditCode: '', unitNatureCode: '310-制造业企业', role: '工艺结构设计实习生',
        auditStatus: 'approved', riskReasons: [],
        phone: '13797158204', parentName: '吴红梅（母亲）', parentPhone: '13627289411', friendName: '郑爽（同专业）', friendPhone: '15271890432',
        rentAddr: '江苏省苏州市工业园区青剑湖雅苑8栋201', customValues: {},
        slots: { s9: 'miss', s12: 'miss', s18: 'miss' }, safety: 'orange', pledgeSigned: true, pledgeSignDataUrl: '', insurance: false, insuranceExpire: '',
        gps: '31.3318°N, 120.7422°E', checkAddr: '最后已知：苏州工业园区金鸡湖大道', distanceMeters: 210,
        log: '前日完成车间装配图纸修订，近2日未提交打卡与请假单。',
        photoScene: 'factory', photoSize: '262KB', photoTime: '2026-12-09 18:02:33', attendanceRate: 86.2, weekendSafeDone: false
      },
      {
        id: '2022040304', name: '孙浩然', college: 'cs', classId: 'cs2203', className: '动漫与游戏2401班', counselor: '张文博',
        whitelistBound: true, city: '深圳', province: '广东', adcode: '440305',
        enterprise: '鹏城深瞳智能科技有限公司', creditCode: '91440300MA5F28109A', unitNatureCode: '310-民营科技企业', role: '算法工程实习生',
        auditStatus: 'approved', riskReasons: [],
        phone: '15172489032', parentName: '孙德胜（父亲）', parentPhone: '13972819402', friendName: '王哲（同班）', friendPhone: '18571620943',
        rentAddr: '广东省深圳市南山区西丽留仙居4栋1108', customValues: {},
        slots: { s9: 'field', s12: 'field', s18: 'ok' }, safety: 'orange', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-06-30',
        gps: '22.9211°N, 113.8824°E', checkAddr: '东莞市松山湖高新区（偏离围栏 58km）', distanceMeters: 58000,
        log: '前往合作硬件厂联调视觉识别模型部署，现场测试帧率稳定在 32FPS。',
        photoScene: 'lab', photoSize: '228KB', photoTime: '2026-12-11 09:08:12', attendanceRate: 95.1, weekendSafeDone: false
      },
      {
        id: '2022080119', name: '郑婉清', college: 'em', classId: 'em2201', className: '电子商务2401班', counselor: '刘思思',
        whitelistBound: true, city: '上海', province: '上海', adcode: '310115',
        enterprise: '申城华信金融信息服务有限公司', creditCode: '91310115MA1K48201R', unitNatureCode: '310-金融服务', role: '数据分析实习生',
        auditStatus: 'approved', riskReasons: [],
        phone: '13971482290', parentName: '郑伟（父亲）', parentPhone: '13886091244', friendName: '苏瑶（室友）', friendPhone: '15927104823',
        rentAddr: '上海市浦东新区张江镇香楠小区19号502', customValues: {},
        slots: { s9: 'ok', s12: 'ok', s18: 'ok' }, safety: 'yellow', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-06-30',
        gps: '31.2094°N, 121.6012°E', checkAddr: '上海市浦东新区银城中路68号', distanceMeters: 95,
        log: '核对 Q4 行业研报原始数据表，完成三张核心指标交叉验证并整理例会纪要。',
        photoScene: 'office', photoSize: '214KB', photoTime: '2026-12-11 09:05:44', attendanceRate: 98.4, weekendSafeDone: false
      },
      {
        id: '2022060222', name: '徐俊杰', college: 'ee', classId: 'ee2202', className: '商务泰语2402班', counselor: '王海涛',
        whitelistBound: true, city: '武汉', province: '湖北', adcode: '420111',
        enterprise: '光谷烽火通信技术有限公司', creditCode: '91420100717924182P', unitNatureCode: '200-国有企业', role: '通信测试实习生',
        auditStatus: 'approved', riskReasons: [],
        phone: '18672910483', parentName: '徐晓明（父亲）', parentPhone: '13707194820', friendName: '刘畅（同班）', friendPhone: '15527109842',
        rentAddr: '湖北省武汉市东湖高新区关山大道保利时代K18栋1503', customValues: {},
        slots: { s9: 'miss', s12: 'miss', s18: 'ok' }, safety: 'yellow', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-06-30',
        gps: '30.4891°N, 114.4125°E', checkAddr: '武汉市东湖高新区高新大道88号（偏移 3.4km）', distanceMeters: 3400,
        log: '下午参与 5G 基站射频指标复测，早间赴运营商机房未及时打开打卡窗口。',
        photoScene: 'lab', photoSize: '241KB', photoTime: '2026-12-11 17:52:18', attendanceRate: 91.8, weekendSafeDone: false
      },
      {
        id: '2022040203', name: '马明哲', college: 'cs', classId: 'cs2202', className: '人工智能技术2402班', counselor: '李明华',
        whitelistBound: true, city: '成都', province: '四川', adcode: '510109',
        enterprise: '天府智算网络科技有限公司', creditCode: '91510100MA6C29184L', unitNatureCode: '310-民营科技企业', role: '运维开发实习生',
        auditStatus: 'approved', riskReasons: [],
        phone: '15827910422', parentName: '马志强（父亲）', parentPhone: '13881920411', friendName: '陈思远（同班）', friendPhone: '13829104821',
        rentAddr: '四川省成都市高新区天府三街新希望国际B座1205', customValues: {},
        slots: { s9: 'ok', s12: 'field', s18: 'ok' }, safety: 'safe', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-06-30',
        gps: '30.5482°N, 104.0691°E', checkAddr: '成都市高新区天府软件园E区', distanceMeters: 160,
        log: '上午梳理监控告警规则，午间随带教导师赴客户机房完成镜像升级。',
        photoScene: 'office', photoSize: '226KB', photoTime: '2026-12-11 08:58:03', attendanceRate: 98.9, weekendSafeDone: false
      },
      {
        id: '2022080208', name: '黄诗雅', college: 'em', classId: 'em2202', className: '会计事务2402班', counselor: '刘思思',
        whitelistBound: true, city: '北京', province: '北京', adcode: '110108',
        enterprise: '立信会计师事务所（北京分所）', creditCode: '91110102MA0082914D', unitNatureCode: '310-专业服务', role: '审计助理实习生',
        auditStatus: 'approved', riskReasons: [],
        phone: '13571829403', parentName: '黄慧兰（母亲）', parentPhone: '13907182294', friendName: '郑婉清（同班）', friendPhone: '13971482290',
        rentAddr: '北京市海淀区知春路锦秋家园6号楼408', customValues: {},
        slots: { s9: 'leave', s12: 'leave', s18: 'leave' }, safety: 'safe', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-06-30',
        gps: '39.9762°N, 116.3324°E', checkAddr: '北京市海淀区（今日已批病假免打卡）', distanceMeters: 0,
        log: '已上传门诊病假单并经班主任审批通过，今日居家休养。',
        photoScene: 'office', photoSize: '218KB', photoTime: '2026-12-09 18:10:22', attendanceRate: 96.5, weekendSafeDone: false
      },
      {
        id: '2022100104', name: '高远帆', college: 'me', classId: 'me2201', className: '新能源汽车2401班', counselor: '周志强',
        whitelistBound: true, city: '杭州', province: '浙江', adcode: '330108',
        enterprise: '海康威视数字技术股份有限公司', creditCode: '91330000733796106P', unitNatureCode: '200-国有控股', role: '结构测试实习生',
        auditStatus: 'pending', riskReasons: [],
        phone: '18771209348', parentName: '高建平（父亲）', parentPhone: '13871920455', friendName: '吴佳琪（同班）', friendPhone: '13797158204',
        rentAddr: '浙江省杭州市滨江区东方郡东区9栋603', customValues: {},
        slots: { s9: 'ok', s12: 'ok', s18: 'ok' }, safety: 'safe', pledgeSigned: true, pledgeSignDataUrl: '', insurance: true, insuranceExpire: '2027-06-30',
        gps: '30.2115°N, 120.2148°E', checkAddr: '杭州市滨江区阡陌路555号', distanceMeters: 110,
        log: '完成新款工业相机防水外壳高低温循环测试，记录 3 组密封圈形变数据。',
        photoScene: 'factory', photoSize: '245KB', photoTime: '2026-12-11 08:51:39', attendanceRate: 99.5, weekendSafeDone: false
      },
      {
        id: '2022040229', name: '林凯', college: 'cs', classId: 'cs2202', className: '人工智能技术2402班', counselor: '李明华',
        whitelistBound: false, city: '武汉', province: '湖北', adcode: '420111',
        enterprise: '星耀高薪境外劳务合作中心', creditCode: '', unitNatureCode: '390-其他企业', role: '客服专员',
        auditStatus: 'leader_review', riskReasons: ['命中敏感行业词：高薪境外', '统一社会信用代码缺失或不足18位'],
        phone: '15827319044', parentName: '林志明（父亲）', parentPhone: '13782910422', friendName: '陈思远（室友）', friendPhone: '13829104821',
        rentAddr: '湖北省武汉市洪山区光谷广场公寓2栋501', customValues: {},
        slots: { s9: 'miss', s12: 'miss', s18: 'miss' }, safety: 'safe', pledgeSigned: false, pledgeSignDataUrl: '', insurance: false, insuranceExpire: '',
        gps: '30.5062°N, 114.3982°E', checkAddr: '待准入复核', distanceMeters: 0,
        log: '已提交实习单位申报，等待专业科分管领导人工复核。',
        photoScene: 'office', photoSize: '210KB', photoTime: '2026-12-11 10:15:00', attendanceRate: 90.0, weekendSafeDone: false
      }
    ];

    const SURNAMES = ['王','李','张','刘','陈','杨','黄','赵','周','吴','徐','孙','胡','朱','高','林','何','郭','马','罗','梁','宋','郑','谢'];
    const GIVEN = ['浩宇','欣怡','子墨','雨桐','宇辰','梓涵','思琪','俊豪','一诺','嘉诚','诗涵','明轩','可馨','博涛','语嫣','天佑','晨曦','泽宇','依诺','文轩'];
    const ENTS = {
      '南宁': ['润建股份有限公司（南宁总部）', '数字广西集团有限公司', '南宁轨道交通运营有限公司'],
      '柳州': ['上汽通用五菱汽车股份有限公司', '广西柳工机械股份有限公司'],
      '深圳': ['比亚迪精密制造有限公司', '大疆创新科技有限公司', '顺丰科技（深圳）有限公司', '迈瑞医疗研发中心'],
      '杭州': ['网易（杭州）网络有限公司', '新华三技术有限公司', '宇视科技股份有限公司', '恒生电子股份有限公司'],
      '上海': ['哔哩哔哩（上海）科技有限公司', '携程计算机技术有限公司', '中芯国际集成电路制造', '联影医疗科技股份有限公司'],
      '武汉': ['华工科技产业股份有限公司', '金山办公（武汉）研发中心', '长江存储科技有限责任公司', '武汉达梦数据库'],
      '北京': ['字节跳动科技有限公司', '小米科技有限责任公司', '京东科技信息技术有限公司', '用友网络科技'],
      '广州': ['广汽研究院智能网联部', '唯品会（中国）有限公司', '小鹏汽车研发总部'],
      '南京': ['南瑞集团有限公司', '诚迈科技（南京）股份有限公司', '中兴通讯南京研发中心'],
      '成都': ['极米科技股份有限公司', '通威太阳能研发部', '四川长虹软件中心'],
      '苏州': ['汇川技术苏州研发中心', '博世汽车部件（苏州）', '科沃斯机器人股份有限公司'],
      '厦门': ['美图网科技有限公司', '瑞幸咖啡（厦门）总部', '亿联网络技术股份有限公司'],
      '西安': ['隆基绿能科技股份有限公司', '中航工业西飞研究院'],
      '重庆': ['长安汽车智能化研究院', '赛力斯集团研发中心'],
      '郑州': ['宇通客车新能源研究院', '超聚变数字技术有限公司'],
      '长沙': ['三一重工智能制造研究院', '中联重科研发中心'],
      '合肥': ['科大讯飞股份有限公司', '蔚来汽车合肥制造基地'],
      '青岛': ['海尔智家研发中心', '海信集团数字技术部'],
      '宁波': ['吉利汽车宁波研发院', '舜宇光学科技研究院']
    };
    const ROLES = {
      cs: ['Java开发实习生', '前端工程师实习生', '测试开发实习生', '云计算运维实习生'],
      ee: ['嵌入式开发实习生', '硬件测试实习生', 'PCB设计助理', '自动化调试实习生'],
      em: ['财务审计实习生', '商业分析实习生', '跨境电商运营', '供应链管理实习生'],
      me: ['机械结构设计实习生', '智能制造工艺员', '质量检测助理', '机器人调试实习生']
    };

    const list = [...heroes];
    let seed = 20261211;
    const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

    for (let i = 0; i < 62; i++) {
      const cls = CLASSES_META[i % CLASSES_META.length];
      const cityObj = i < CITIES_META.length ? CITIES_META[i] : CITIES_META[Math.floor(Math.pow(rand(), 1.6) * CITIES_META.length)];
      const entList = ENTS[cityObj.name] || ['智联科技实业有限公司'];
      const ent = entList[i % entList.length];
      const name = SURNAMES[Math.floor(rand() * SURNAMES.length)] + GIVEN[Math.floor(rand() * GIVEN.length)];
      const stuId = `2022${String(cls.college === 'cs' ? 4 : cls.college === 'ee' ? 6 : cls.college === 'em' ? 8 : 10).padStart(2, '0')}${String(110 + i).padStart(4, '0')}`;
      const r9 = rand(), r12 = rand(), r18 = rand();
      const s9 = r9 < 0.03 ? 'miss' : r9 < 0.06 ? 'field' : r9 < 0.08 ? 'leave' : 'ok';
      const s12 = s9 === 'leave' ? 'leave' : (r12 < 0.05 ? 'miss' : r12 < 0.09 ? 'field' : 'ok');
      const s18 = s9 === 'leave' ? 'leave' : (r18 < 0.10 ? 'miss' : r18 < 0.14 ? 'field' : 'ok');
      const p1 = '1' + (35 + Math.floor(rand() * 54)) + String(Math.floor(10000000 + rand() * 89999999));
      const p2 = '1' + (35 + Math.floor(rand() * 54)) + String(Math.floor(10000000 + rand() * 89999999));
      const p3 = '1' + (35 + Math.floor(rand() * 54)) + String(Math.floor(10000000 + rand() * 89999999));
      const missingCode = i === 18 || i === 33;

      list.push({
        id: stuId, name, college: cls.college, classId: cls.id, className: cls.name, counselor: cls.counselor,
        whitelistBound: i % 19 !== 0, city: cityObj.name, province: cityObj.province, adcode: cityObj.adcode,
        enterprise: ent, creditCode: missingCode ? '' : `91${String(110000 + Math.floor(rand() * 440000))}MA${String(100000 + i)}X`,
        unitNatureCode: i % 4 === 0 ? '200-国有企业' : '310-民营科技企业', role: ROLES[cls.college][i % 4],
        auditStatus: i === 5 ? 'pending' : 'approved', riskReasons: [],
        phone: p1, parentName: name[0] + (rand() > 0.5 ? '建国（父亲）' : '淑芬（母亲）'), parentPhone: p2,
        friendName: SURNAMES[(i + 5) % SURNAMES.length] + GIVEN[(i + 3) % GIVEN.length] + '（同学）', friendPhone: p3,
        rentAddr: `${cityObj.province}${cityObj.name}市高新科技园安居公寓${(i % 12) + 1}栋${(i % 9) + 1}0${(i % 6) + 1}`,
        customValues: {},
        slots: { s9, s12, s18 }, safety: 'safe', pledgeSigned: i !== 21, pledgeSignDataUrl: '',
        insurance: i !== 18 && i !== 33, insuranceExpire: (i !== 18 && i !== 33) ? '2027-06-30' : '',
        gps: `${(cityObj.lat + (rand() - 0.5) * 0.04).toFixed(4)}°N, ${(cityObj.lon + (rand() - 0.5) * 0.04).toFixed(4)}°E`,
        checkAddr: `${cityObj.name}市高新技术产业开发区 · ${ent.slice(0, 7)}园区`, distanceMeters: 80 + (i % 400),
        log: '今日跟进部门实习任务并整理工作记录，已按要求完成现场水印打卡。',
        photoScene: cls.college === 'me' ? 'factory' : cls.college === 'ee' ? 'lab' : 'office',
        photoSize: `${215 + (i % 48)}KB`, photoTime: `2026-12-11 08:${String(46 + (i % 12)).padStart(2, '0')}:18`,
        attendanceRate: Number((92.5 + rand() * 7.5).toFixed(1)), weekendSafeDone: false
      });
    }

    // 补充中职法定合规三件套、侨校多证件类型与企业师傅扫码考核数据
    const HERO_EXTRAS = {
      '2022040105': { idType: '居民身份证', idMasked: '450107200803****15', age: 18, isMinor: false, parentConsentSigned: true, parentConsentAt: '2026-11-28 20:14', tripartiteSigned: true, logScore: 95, mentorEvalDone: true, mentorScore: 96, mentorName: '陈工（腾讯前端组）', mentorTags: ['出勤守时', '技能扎实', '主动担当'], mentorComment: '明远同学专业基础扎实，在岗期间严格遵守研发安全规范，高质量完成小程序组件联调任务。', mentorEvalAt: '2026-12-10 16:30' },
      '2022040218': { idType: '居民身份证', idMasked: '450103200806****28', age: 18, isMinor: false, parentConsentSigned: true, parentConsentAt: '2026-11-29 19:40', tripartiteSigned: true, logScore: 88, mentorEvalDone: false, mentorScore: 0, mentorName: '待核实', mentorTags: [], mentorComment: '', mentorEvalAt: '' },
      '2022060109': { idType: '居民身份证', idMasked: '450204200804****31', age: 18, isMinor: false, parentConsentSigned: true, parentConsentAt: '2026-11-27 21:05', tripartiteSigned: true, logScore: 76, mentorEvalDone: false, mentorScore: 0, mentorName: '黄主管', mentorTags: [], mentorComment: '', mentorEvalAt: '' },
      '2022080315': { idType: '居民身份证', idMasked: '450305200805****42', age: 18, isMinor: false, parentConsentSigned: true, parentConsentAt: '2026-11-28 18:22', tripartiteSigned: true, logScore: 92, mentorEvalDone: true, mentorScore: 93, mentorName: '林店长', mentorTags: ['实操熟练', '沟通积极', '服务规范'], mentorComment: '实习态度认真负责，岗位技能进步明显。', mentorEvalAt: '2026-12-09 15:20' },
      '2022080119': { idType: '外籍护照（华裔）', idMasked: 'E84****92', age: 18, isMinor: false, parentConsentSigned: true, parentConsentAt: '2026-11-26 20:10', tripartiteSigned: true, logScore: 94, mentorEvalDone: true, mentorScore: 95, mentorName: '周总监', mentorTags: ['双语优势', '数据严谨', '协作顺畅'], mentorComment: '充分发挥侨校双语与跨境电商专业优势，表现优异。', mentorEvalAt: '2026-12-10 11:15' },
      '2022060222': { idType: '港澳台居民居住证', idMasked: '810000200802****18', age: 18, isMinor: false, parentConsentSigned: true, parentConsentAt: '2026-11-28 21:30', tripartiteSigned: true, logScore: 89, mentorEvalDone: true, mentorScore: 90, mentorName: '赵工', mentorTags: ['出勤守时', '动手能力强'], mentorComment: '能够快速适应外语与技术跨岗协同工作。', mentorEvalAt: '2026-12-09 17:40' },
      '2022100104': { idType: '居民身份证', idMasked: '450122200904****19', age: 17, isMinor: true, parentConsentSigned: false, parentConsentAt: '', tripartiteSigned: true, logScore: 93, mentorEvalDone: false, mentorScore: 0, mentorName: '钱工（高级技师）', mentorTags: [], mentorComment: '', mentorEvalAt: '' },
      '2022100211': { idType: '居民身份证', idMasked: '450981200902****26', age: 17, isMinor: true, parentConsentSigned: false, parentConsentAt: '', tripartiteSigned: false, logScore: 84, mentorEvalDone: false, mentorScore: 0, mentorName: '刘工', mentorTags: [], mentorComment: '', mentorEvalAt: '' },
      '2022040229': { idType: '居民身份证', idMasked: '450108200905****53', age: 17, isMinor: true, parentConsentSigned: false, parentConsentAt: '', tripartiteSigned: false, logScore: 82, mentorEvalDone: false, mentorScore: 0, mentorName: '待分配', mentorTags: [], mentorComment: '', mentorEvalAt: '' }
    };

    list.forEach((stu, idx) => {
      const ex = HERO_EXTRAS[stu.id];
      if (ex) {
        Object.assign(stu, ex);
      } else {
        const isMin = idx % 9 === 0;
        const idT = idx % 23 === 0 ? '港澳台居民居住证' : (idx % 31 === 0 ? '外籍护照（华裔）' : '居民身份证');
        stu.idType = idT;
        stu.idMasked = idT === '外籍护照（华裔）' ? `E7${10 + (idx % 89)}****${20 + (idx % 70)}` : (idT === '港澳台居民居住证' ? `82000020080${(idx % 9) + 1}****${10 + (idx % 80)}` : `45010${(idx % 8) + 2}${isMin ? '2009' : '2008'}0${(idx % 9) + 1}****${10 + (idx % 85)}`);
        stu.age = isMin ? 17 : 18;
        stu.isMinor = isMin;
        stu.parentConsentSigned = idx % 17 !== 0;
        stu.parentConsentAt = stu.parentConsentSigned ? '2026-11-29 19:30' : '';
        stu.tripartiteSigned = idx % 22 !== 0;
        stu.logScore = 86 + (idx % 13);
        stu.mentorEvalDone = idx % 5 !== 0;
        stu.mentorScore = stu.mentorEvalDone ? (85 + (idx % 14)) : 0;
        stu.mentorName = (stu.customValues && stu.customValues.mentor_name) || '企业带教导师';
        stu.mentorTags = stu.mentorEvalDone ? ['出勤守时', '态度端正', '实操达标'] : [];
        stu.mentorComment = stu.mentorEvalDone ? '在岗实习表现良好，遵守企业规章制度，按时保质完成岗位任务。' : '';
        stu.mentorEvalAt = stu.mentorEvalDone ? '2026-12-10 15:00' : '';
      }
      stu.parentConsentSigner = stu.parentConsentSigned ? stu.parentName : '';
      stu.tripartiteNo = stu.tripartiteSigned ? `GXHQ-2026-${stu.id.slice(-4)}` : '';
      stu.teacherComment = stu.teacherComment || '该生实习期间严格执行防伪水印考勤与原创日志规范，安全意识强，符合学校岗位实习考核标准。';
    });
    return list;
  }

  function createDefaultState() {
    const defaultSlots = [
      { key: 's9',  label: '晨间到岗', startTime: '08:30', endTime: '09:30', lateGraceMin: 15, requirePhoto: true,  maxPhotos: 3, minLogChars: 0  },
      { key: 's12', label: '午间在岗', startTime: '11:30', endTime: '12:30', lateGraceMin: 15, requirePhoto: false, maxPhotos: 2, minLogChars: 0  },
      { key: 's18', label: '晚间离岗', startTime: '17:30', endTime: '18:30', lateGraceMin: 30, requirePhoto: true,  maxPhotos: 3, minLogChars: 10 }
    ];

    return {
      version: 5,
      updatedAt: Date.now(),

      /* --- 1. 组织与人员主数据 --- */
      orgColleges: [
        { id: 'cs', name: '信息专业科', short: '信息专业科', dean: '陈明哲（专业科主任）', code: 'HQ-IT' },
        { id: 'ee', name: '外语专业科', short: '外语专业科', dean: '刘建国（专业科主任）', code: 'HQ-FL' },
        { id: 'em', name: '商务专业科', short: '商务专业科', dean: '周丽华（专业科主任）', code: 'HQ-BM' },
        { id: 'me', name: '汽车与智能制造部', short: '汽修智造部', dean: '吴伟民（部主任）', code: 'HQ-AM' }
      ],
      orgClasses: CLASSES_META.map(c => ({ ...c })),
      staffAccounts: [
        { id: 'T0001', name: '教务与招就科管理员', role: 'admin', college: 'all', scopeDesc: '全校全局治理与配置', phone: '13907110001', active: true },
        { id: 'T0002', name: '陈明哲（信息专业科主任）', role: 'leader', college: 'cs', scopeDesc: '信息专业科驾驶舱/督办/高危复核', phone: '13907110002', active: true },
        { id: 'T0003', name: '刘建国（外语专业科主任）', role: 'leader', college: 'ee', scopeDesc: '外语专业科驾驶舱/督办', phone: '13907110003', active: true },
        { id: 'T1001', name: '李明华', role: 'counselor', college: 'cs', scopeDesc: '计算机网络2401班、人工智能技术2402班', phone: '13871128901', active: true },
        { id: 'T1002', name: '张文博', role: 'counselor', college: 'cs', scopeDesc: '动漫与游戏2401班', phone: '13871128902', active: true },
        { id: 'T1003', name: '王海涛', role: 'counselor', college: 'ee', scopeDesc: '商务越南语2401班、商务泰语2402班', phone: '13871128903', active: true },
        { id: 'T1004', name: '刘思思', role: 'counselor', college: 'em', scopeDesc: '电子商务2401班、会计事务2402班', phone: '13871128904', active: true },
        { id: 'T1005', name: '赵建国', role: 'counselor', college: 'em', scopeDesc: '西餐烹饪2403班', phone: '13871128905', active: true },
        { id: 'T1006', name: '周志强', role: 'counselor', college: 'me', scopeDesc: '新能源汽车2401班、工业机器人2402班', phone: '13871128906', active: true }
      ],
      students: buildSeedStudents(),

      /* --- 2. 多套考勤规则方案（支持按专业科/班级套用） --- */
      ruleSchemes: [
        {
          id: 'scheme_default',
          name: '默认三时段标准方案（9/12/18点）',
          desc: '适用于理工及全校常规岗位实习班级',
          isDefault: true,
          slots: defaultSlots,
          geofenceRadiusMeters: 1000,
          workDays: [1, 2, 3, 4, 5],
          holidayDates: ['2027-01-01', '2027-02-17', '2027-02-18'],
          weekendSafeCheckEnabled: true
        },
        {
          id: 'scheme_twoslot',
          name: '商贸外语外勤弹性双时段方案（9/18点）',
          desc: '适用于商务专业科及外语专业科外勤实习班级',
          isDefault: false,
          slots: [
            { key: 's9',  label: '晨间到岗', startTime: '08:30', endTime: '09:30', lateGraceMin: 20, requirePhoto: true, maxPhotos: 2, minLogChars: 0 },
            { key: 's18', label: '晚间离岗', startTime: '17:30', endTime: '19:00', lateGraceMin: 30, requirePhoto: true, maxPhotos: 2, minLogChars: 15 }
          ],
          geofenceRadiusMeters: 1500,
          workDays: [1, 2, 3, 4, 5],
          holidayDates: ['2027-01-01', '2027-02-17', '2027-02-18'],
          weekendSafeCheckEnabled: true
        }
      ],

      /* 向后兼容快捷引用（始终镜像默认方案 + 安全阈值） */
      rules: {
        slots: defaultSlots,
        geofenceRadiusMeters: 1000,
        workDays: [1, 2, 3, 4, 5],
        holidayDates: ['2027-01-01', '2027-02-17', '2027-02-18'],
        weekendSafeCheckEnabled: true,
        duressCode: '青松常在',
        missingRedLineDays: 3,
        crossProvinceKm: 300,
        escalateHours: 2,
        enableNewDeviceAlert: true
      },

      /* --- 3. 动态采集字段配置（解决“具体收集内容不定”） --- */
      dynamicFields: [
        { key: 'enterprise', label: '实习单位全称', scope: 'apply', type: 'text', required: true, enabled: true, system: true, placeholder: '请输入工商注册全称' },
        { key: 'creditCode', label: '统一社会信用代码', scope: 'apply', type: 'text', required: true, enabled: true, system: true, placeholder: '18位统一社会信用代码' },
        { key: 'city', label: '实习城市与地图选点', scope: 'apply', type: 'select', required: true, enabled: true, system: true, options: '全国省市行政区划' },
        { key: 'parentContact', label: '双紧急联系人（家长+密友）', scope: 'apply', type: 'text', required: true, enabled: true, system: true, placeholder: '加密脱敏存储' },
        { key: 'rentAddr', label: '外地租住大概位置', scope: 'apply', type: 'text', required: true, enabled: true, system: true, placeholder: '仅应急使用' },
        { key: 'mentor_name', label: '企业带教导师姓名', scope: 'apply', type: 'text', required: false, enabled: true, system: false, placeholder: '如：王工' },
        { key: 'salary_band', label: '实习补贴区间', scope: 'apply', type: 'select', required: false, enabled: true, system: false, options: '2000元以下,2000-3000元/月,3000-4500元/月,4500元以上,面议' },
        { key: 'retention_intent', label: '企业留用转正意向', scope: 'apply', type: 'select', required: false, enabled: true, system: false, options: '有转正意向,观望中,暂无意向' },
        { key: 'checkin_log', label: '当日原创实习日志', scope: 'checkin', type: 'textarea', required: true, enabled: true, system: true, placeholder: '坚持本人真实原创，不提供AI代写' },
        { key: 'checkin_task_tag', label: '当日主要工作类型', scope: 'checkin', type: 'select', required: false, enabled: true, system: false, options: '研发/技术实施,客户现场/外勤,文档与会议,培训学习' }
      ],

      /* --- 4. 准入风控词库 --- */
      riskPolicy: {
        sensitiveKeywords: ['夜总会', 'KTV', '培训贷', '高薪境外', '异常中介', '无资质劳务', '通宵夜班'],
        highRiskCities: ['某边境涉诈高危区', '西双版纳边境口岸', '边境未备案口岸区'],
        blacklistEnterprises: ['某黑中介人力咨询有限公司'],
        aseanWhitelistEnterprises: [
          '凭祥跨境电商产教融合实训基地',
          '东兴东盟国际商贸合作有限公司',
          '中国—东盟博览会秘书处合作服务基地'
        ]
      },

      /* --- 5. 系统全局合规与成本护栏参数 --- */
      systemConfig: {
        schoolName: '广西华侨学校',
        academicTerm: '2026-2027 学年毕业实习季',
        maxPhotoSizeKB: 300,
        maxPhotosPerCheckin: 3,
        allowVideoUpload: false,      // 锁定红线
        allowStudentAIWrite: false,   // 锁定红线
        allowBackgroundGPS: false,    // 锁定隐私红线
        maskSensitiveByDefault: true,
        requireReasonForDecrypt: true,
        cloudMonthlyAlertYuan: 30,
        evalWeights: { attendance: 40, log: 30, mentor: 30 }
      },

      alerts: [
        {
          id: 'ALT-1211-01', level: 'red', status: 'active', shortTag: '暗码求助',
          studentId: '2022040218', college: 'cs', city: '广州',
          ruleName: '防挟持隐蔽安全暗码求助', time: '14:22',
          summary: '打卡日志触发学校预设暗码【青松常在】，前端已伪装“打卡成功”，后台静默置顶告警。',
          detailLoc: '广州市番禺区某封闭厂区（偏离报备点 14.2km）',
          supervisedBy: '', supervisedNote: '', supervisedAt: '',
          disposalAction: '', disposalNote: '', closedAt: ''
        },
        {
          id: 'ALT-1211-02', level: 'red', status: 'active', shortTag: '失联 72h',
          studentId: '2022060109', college: 'ee', city: '广州',
          ruleName: '连续 3 天零打卡失联红线', time: '09:35',
          summary: '连续 3 个工作日零打卡且无请假审批，昨日班主任微信提醒未读未回。',
          detailLoc: '最后已知：广州市白云区嘉禾望岗（72小时前）',
          supervisedBy: '', supervisedNote: '', supervisedAt: '',
          disposalAction: '', disposalNote: '', closedAt: ''
        },
        {
          id: 'ALT-1211-03', level: 'red', status: 'active', shortTag: '一键 SOS',
          studentId: '2022080315', college: 'em', city: '厦门',
          ruleName: '一键 SOS 紧急人身求助', time: '16:40',
          summary: '反馈疑似遭遇黑中介扣押身份证与培训贷胁迫，已携带精确 GPS 与家长电话直达应急席。',
          detailLoc: '厦门市思明区软件园一期 C 座大厅',
          supervisedBy: '科部分管领导', supervisedNote: '请赵建国老师 15 分钟内联系学生并联动家长核实！', supervisedAt: '16:44',
          disposalAction: '', disposalNote: '', closedAt: ''
        },
        {
          id: 'ALT-1211-04', level: 'orange', status: 'active', shortTag: '跨省跳变',
          studentId: '2022040127', college: 'cs', city: '杭州',
          ruleName: '跨省无报备位置跳变异常', time: '09:18',
          summary: '昨日在杭州滨江，今日定位突现外省偏远县域（跨距 846km）且无外勤报备。',
          detailLoc: '异常偏移：杭州 → 外省偏远县域（846km）',
          supervisedBy: '', supervisedNote: '', supervisedAt: '',
          disposalAction: '', disposalNote: '', closedAt: ''
        },
        {
          id: 'ALT-1211-05', level: 'orange', status: 'active', shortTag: '连缺 2 天',
          studentId: '2022100211', college: 'me', city: '苏州',
          ruleName: '连续 2 天缺卡 · 保险待补传', time: '12:30',
          summary: '连续 2 日无考勤打卡与调休记录，且实习意外险待补传。',
          detailLoc: '苏州工业园区金鸡湖大道',
          supervisedBy: '', supervisedNote: '', supervisedAt: '',
          disposalAction: '', disposalNote: '', closedAt: ''
        },
        {
          id: 'ALT-1211-06', level: 'orange', status: 'active', shortTag: '超围栏',
          studentId: '2022040304', college: 'cs', city: '深圳',
          ruleName: '跨市超围栏打卡（58km）', time: '09:08',
          summary: '今日 9:00 与 12:00 定位均在东莞松山湖，偏离深圳申报围栏 58km 且未报备。',
          detailLoc: '东莞市松山湖高新区（偏离 58km）',
          supervisedBy: '', supervisedNote: '', supervisedAt: '',
          disposalAction: '', disposalNote: '', closedAt: ''
        },
        {
          id: 'ALT-1211-07', level: 'yellow', status: 'active', shortTag: '换机登录',
          studentId: '2022080119', college: 'em', city: '上海',
          ruleName: '新设备指纹登录打卡', time: '09:05',
          summary: '检测到账号在新手机设备登录打卡，建议关注是否为本人换机，防范代打。',
          detailLoc: '上海市浦东新区银城中路68号（围栏内）',
          supervisedBy: '', supervisedNote: '', supervisedAt: '',
          disposalAction: '', disposalNote: '', closedAt: ''
        },
        {
          id: 'ALT-1211-08', level: 'yellow', status: 'active', shortTag: '单日缺卡',
          studentId: '2022060222', college: 'ee', city: '武汉',
          ruleName: '单日缺卡 ≥ 2 次且围栏偏移', time: '12:32',
          summary: '今日 09:00 与 12:00 两次缺卡，昨日晚间打卡偏离企业围栏 3.4km。',
          detailLoc: '武汉市东湖高新区高新大道88号',
          supervisedBy: '', supervisedNote: '', supervisedAt: '',
          disposalAction: '', disposalNote: '', closedAt: ''
        },
        {
          id: 'ALT-1210-09', level: 'orange', status: 'closed', shortTag: '已销号',
          studentId: '2022040203', college: 'cs', city: '成都',
          ruleName: '超企业电子围栏 12km', time: '昨日 14:15',
          summary: '午间定位偏离成都软件园报备点 12km。',
          detailLoc: '成都市武侯区客户现场机房',
          supervisedBy: '', supervisedNote: '', supervisedAt: '',
          disposalAction: '核实为正常外勤公干（已补外勤单）',
          disposalNote: '班主任李明华已电话核实并查验企业微信派工单截图，确认安全，已销号归档。',
          closedAt: '2026-12-10 14:48'
        }
      ],
      leaves: [
        { id: 'LV-1211-01', studentId: '2022040304', studentName: '孙浩然', className: '动漫与游戏2401班', counselor: '张文博', type: '外勤报备', dateRange: '12/11 全天', reason: '赴东莞松山湖合作硬件厂联调模型部署', status: 'pending', rejectReason: '' },
        { id: 'LV-1211-02', studentId: '2022040229', studentName: '林凯', className: '人工智能技术2402班', counselor: '李明华', type: '病假申请', dateRange: '12/11 下午', reason: '急性牙髓炎赴口腔医院就诊（已附挂号单）', status: 'pending', rejectReason: '' }
      ],
      visits: [
        { id: 'VIS-01', date: '2026-12-10', counselor: '李明华', mode: '线上视频抽查', target: '张明远 · 腾讯科技（深圳）', note: '视频核验工位环境与带教导师反馈，在岗状态良好。' },
        { id: 'VIS-02', date: '2026-12-08', counselor: '王海涛', mode: '线下实地走访', target: '光谷烽火通信（武汉 6 名实习生）', note: '与企业 HR 及指导老师座谈，核验住宿安全与劳动防护落实情况。' }
      ],
      rollCall: {
        active: true, id: 'RC-1211-TYPHOON', title: '华南沿海台风橙色预警 · 定向报平安', level: '台风橙色预警',
        cities: ['深圳', '广州', '厦门'],
        template: '【侨校应急点名】气象台发布台风橙色预警，请深圳、广州、厦门实习同学立即留在安全室内，点击下方“1秒报平安”确认安全状态。',
        totalCount: 328, confirmedCount: 324, confirmedStudentIds: [], dispatchedAt: '17:20'
      },
      eduMapping: [
        { header: '学号', fieldKey: 'id', dictName: '中职学籍唯一键', required: true, enabled: true },
        { header: '姓名', fieldKey: 'name', dictName: '实名白名单', required: true, enabled: true },
        { header: '实习单位全称', fieldKey: 'enterprise', dictName: '工商注册全称', required: true, enabled: true },
        { header: '统一社会信用代码', fieldKey: 'creditCode', dictName: '18位国标校验', required: true, enabled: true },
        { header: '单位性质代码', fieldKey: 'unitNatureCode', dictName: '教育部标准字典', required: true, enabled: true },
        { header: '单位所在地代码', fieldKey: 'adcode', dictName: 'GB/T 2260 行政区划', required: true, enabled: true },
        { header: '累计出勤率(%)', fieldKey: 'attendanceRate', dictName: '过程考勤统计', required: false, enabled: true },
        { header: '安全承诺书', fieldKey: 'pledgeSigned', dictName: '布尔转中文', required: true, enabled: true },
        { header: '实习责任险', fieldKey: 'insurance', dictName: '核验状态', required: true, enabled: true },
        { header: '家长知情同意书', fieldKey: 'parentConsentSigned', dictName: '微信电子签核验', required: true, enabled: true },
        { header: '岗位实习三方协议', fieldKey: 'tripartiteSigned', dictName: '教育部范本归档', required: true, enabled: true }
      ],
      decryptedStudentIds: [],
      auditLogs: [
        { ts: '18:02', actor: '云端巡检引擎', type: 'patrol', msg: '完成 18:00 时段全校巡检（1,196 人），无新增失联红线。' },
        { ts: '17:54', actor: '媒体压缩网关', type: 'cost', msg: '今日接收 3,284 张端侧压缩水印照（均值 231KB），零视频高流量消耗。' },
        { ts: '17:41', actor: '赵建国（班主任）', type: 'decrypt', msg: '应急解密查看 林晓雨（2022080315）家长手机号，已留痕审计 #AUD-0891。' },
        { ts: '16:44', actor: '科部分管领导', type: 'supervise', msg: '在领导驾驶舱对高危预警 ALT-1211-03（林晓雨 SOS）发起一键督办。' },
        { ts: '14:22', actor: '静默暗码引擎', type: 'alert', msg: '捕获 陈思远 隐蔽暗码【青松常在】，前端伪装正常打卡，后台静默推送红警。' }
      ]
    };
  }

  let channel = null;
  try { if (typeof BroadcastChannel !== 'undefined') channel = new BroadcastChannel(CHANNEL_NAME); } catch (e) {}
  const listeners = new Set();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 5 && Array.isArray(parsed.students)) return parsed;
      }
    } catch (e) {}
    const fresh = createDefaultState();
    saveState(fresh, false);
    return fresh;
  }

  function saveState(state, broadcast = true) {
    state.updatedAt = Date.now();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    if (broadcast && channel) { try { channel.postMessage({ type: 'SYNC', updatedAt: state.updatedAt }); } catch (e) {} }
    notifyAll();
  }

  function notifyAll() {
    const s = loadState();
    listeners.forEach(fn => { try { fn(s); } catch (e) { console.error(e); } });
  }

  if (channel) channel.onmessage = () => notifyAll();
  window.addEventListener('storage', (e) => { if (e.key === STORAGE_KEY) notifyAll(); });

  function mutate(fn) {
    const state = loadState();
    const res = fn(state);
    saveState(state, true);
    return res;
  }

  function screenEnterprise(state, enterpriseName, cityName, creditCode, stu, isNightShift) {
    const reasons = [];
    const nameStr = (enterpriseName || '').trim();
    const cityStr = (cityName || '').trim();
    const wl = state.riskPolicy.aseanWhitelistEnterprises || [];
    const hitAseanWhitelist = wl.some(w => w && nameStr.includes(w));

    state.riskPolicy.sensitiveKeywords.forEach(kw => { if (kw && nameStr.includes(kw)) reasons.push(`命中敏感行业词：${kw}`); });
    state.riskPolicy.blacklistEnterprises.forEach(bl => { if (bl && nameStr.includes(bl)) reasons.push(`命中学校黑名单企业：${bl}`); });
    if (!hitAseanWhitelist) {
      state.riskPolicy.highRiskCities.forEach(hc => { if (hc && (cityStr.includes(hc) || nameStr.includes(hc))) reasons.push(`命中高风险区域：${hc}`); });
    }
    if (stu && stu.isMinor) {
      const minorHazard = isNightShift || ['夜', '娱乐', '酒吧', 'KTV', '高空', '矿', '高危'].some(k => nameStr.includes(k));
      if (minorHazard) {
        reasons.unshift('【未成年法定红线】该生未满18周岁，严禁安排夜班/娱乐/高危岗位');
      }
    }
    if (!creditCode || creditCode.trim().length < 15) reasons.push('统一社会信用代码缺失或不足18位');
    return { reasons, hitAseanWhitelist };
  }

  function syncDefaultSchemeToRules(state) {
    const def = state.ruleSchemes.find(s => s.isDefault) || state.ruleSchemes[0];
    if (!def) return;
    state.rules.slots = def.slots;
    state.rules.geofenceRadiusMeters = def.geofenceRadiusMeters;
    state.rules.workDays = def.workDays;
    state.rules.holidayDates = def.holidayDates;
    state.rules.weekendSafeCheckEnabled = def.weekendSafeCheckEnabled;
  }

  const CIGStore = {
    COLLEGES, CITIES_META, CLASSES_META, DISASTER_PRESETS,
    maskPhone, maskAddr, nowHM, nowFull,
    getState: loadState,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    resetDemoData() { const fresh = createDefaultState(); saveState(fresh, true); return fresh; },

    /* --- 1. 组织架构 & 教职工 RBAC 管理 --- */
    addClassUnit(cls, actor = '教务管理员') {
      return mutate(state => {
        const id = cls.id || `cls_${Date.now().toString().slice(-4)}`;
        state.orgClasses.push({
          id, name: cls.name, major: cls.major || '未分组专业', college: cls.college || 'cs',
          grade: cls.grade || '2026届', counselor: cls.counselor || '李明华',
          total: Number(cls.total) || 35, rate: 96.0, missingToday: 0,
          ruleSchemeId: cls.ruleSchemeId || 'scheme_default'
        });
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'org', msg: `新增班级组织「${cls.name}」，绑定班主任 ${cls.counselor}。` });
        return id;
      });
    },

    updateClassUnit(classId, patch, actor = '教务管理员') {
      return mutate(state => {
        const target = state.orgClasses.find(c => c.id === classId);
        if (!target) return false;
        Object.assign(target, patch);
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'org', msg: `更新班级「${target.name}」配置（班主任：${target.counselor}，考勤方案：${target.ruleSchemeId}）。` });
        return true;
      });
    },

    addStaffAccount(staff, actor = '教务管理员') {
      return mutate(state => {
        const id = staff.id || `T${1010 + state.staffAccounts.length}`;
        state.staffAccounts.unshift({ id, name: staff.name, role: staff.role, college: staff.college, scopeDesc: staff.scopeDesc, phone: staff.phone, active: true });
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'rbac', msg: `新增教职工账号「${staff.name}」（角色：${staff.role}，管辖：${staff.scopeDesc}）。` });
        return id;
      });
    },

    toggleStaffActive(staffId, actor = '教务管理员') {
      return mutate(state => {
        const st = state.staffAccounts.find(x => x.id === staffId);
        if (!st) return false;
        st.active = !st.active;
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'rbac', msg: `${st.active ? '启用' : '停用'}教职工账号「${st.name}」（${st.id}）。` });
        return true;
      });
    },

    /* --- 2. 学生白名单与建档管理 --- */
    importStudentsBatch(rows, actor = '教务管理员') {
      return mutate(state => {
        let added = 0;
        rows.forEach(r => {
          if (!r.id || !r.name || state.students.some(s => s.id === r.id)) return;
          const cls = state.orgClasses.find(c => c.id === r.classId) || state.orgClasses[0];
          const cityObj = CITIES_META.find(c => c.name === r.city) || CITIES_META[0];
          state.students.unshift({
            id: r.id, name: r.name, college: cls.college, classId: cls.id, className: cls.name, counselor: cls.counselor,
            whitelistBound: false, city: cityObj.name, province: cityObj.province, adcode: cityObj.adcode,
            enterprise: r.enterprise || '待学生小程序申报', creditCode: r.creditCode || '', unitNatureCode: '310-民营科技企业', role: r.role || '待填报',
            auditStatus: 'pending', riskReasons: [], phone: r.phone || '13800138000',
            parentName: '待补充', parentPhone: '13900139000', friendName: '待补充', friendPhone: '15800158000',
            rentAddr: '待学生建档补充', customValues: {},
            slots: { s9: 'miss', s12: 'miss', s18: 'miss' }, safety: 'safe', pledgeSigned: false, pledgeSignDataUrl: '',
            insurance: false, insuranceExpire: '', gps: `${cityObj.lat}°N, ${cityObj.lon}°E`, checkAddr: '尚未打卡', distanceMeters: 0,
            log: '（新导入白名单学生，等待首次微信绑定与实习建档）', photoScene: 'office', photoSize: '0KB', photoTime: '-', attendanceRate: 100.0, weekendSafeDone: false, idType: r.idType || '居民身份证', idMasked: r.idMasked || '450107200806****12', age: Number(r.age) || 18, isMinor: Number(r.age) < 18, parentConsentSigned: false, parentConsentAt: '', parentConsentSigner: '', tripartiteSigned: false, tripartiteNo: '', logScore: 90, mentorEvalDone: false, mentorScore: 0, mentorName: '待分配', mentorTags: [], mentorComment: '', mentorEvalAt: '', teacherComment: '待期末综合评定'
          });
          added++;
        });
        if (added > 0) state.auditLogs.unshift({ ts: nowHM(), actor, type: 'import', msg: `批量导入毕业生白名单 ${added} 人，已开放微信小程序学号核销。` });
        return added;
      });
    },

    updateStudentRecord(studentId, patch, actor = '教务管理员') {
      return mutate(state => {
        const stu = state.students.find(s => s.id === studentId);
        if (!stu) return false;
        Object.assign(stu, patch);
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'edit', msg: `更新学生 ${stu.name}（${stu.id}）主数据记录。` });
        return true;
      });
    },

    /* --- 3. 动态采集字段配置 --- */
    addDynamicField(field, actor = '教务管理员') {
      return mutate(state => {
        const key = field.key || `custom_${Date.now().toString().slice(-4)}`;
        state.dynamicFields.push({
          key, label: field.label, scope: field.scope || 'apply', type: field.type || 'text',
          required: !!field.required, enabled: true, system: false,
          placeholder: field.placeholder || `请填写${field.label}`, options: field.options || ''
        });
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'config', msg: `新增动态采集字段「${field.label}」（${field.scope === 'apply' ? '实习申报表单' : '每日打卡附加'}），已实时同步至小程序端。` });
        return key;
      });
    },

    updateDynamicField(key, patch, actor = '教务管理员') {
      return mutate(state => {
        const f = state.dynamicFields.find(x => x.key === key);
        if (!f) return false;
        Object.assign(f, patch);
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'config', msg: `更新采集字段「${f.label}」（启用：${f.enabled ? '是' : '否'}，必填：${f.required ? '是' : '否'}）。` });
        return true;
      });
    },

    removeDynamicField(key, actor = '教务管理员') {
      return mutate(state => {
        const f = state.dynamicFields.find(x => x.key === key);
        if (!f || f.system) return false;
        state.dynamicFields = state.dynamicFields.filter(x => x.key !== key);
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'config', msg: `移除自定义采集字段「${f.label}」。` });
        return true;
      });
    },

    /* --- 4. 多套考勤规则方案 + 安全风控 + 系统参数 --- */
    saveRuleScheme(schemeId, patch, actor = '教务管理员') {
      return mutate(state => {
        const sc = state.ruleSchemes.find(s => s.id === schemeId);
        if (!sc) return false;
        Object.assign(sc, patch);
        syncDefaultSchemeToRules(state);
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'rule', msg: `更新考勤方案「${sc.name}」（围栏 ${sc.geofenceRadiusMeters}m，${sc.slots.length} 个时段），已实时下发小程序端。` });
        return sc;
      });
    },

    addRuleScheme(scheme, actor = '教务管理员') {
      return mutate(state => {
        const id = `scheme_${Date.now().toString().slice(-4)}`;
        state.ruleSchemes.push({
          id, name: scheme.name, desc: scheme.desc || '自定义考勤方案', isDefault: false,
          slots: [
            { key: 's9', label: '晨间到岗', startTime: '08:30', endTime: '09:30', lateGraceMin: 15, requirePhoto: true, maxPhotos: 2, minLogChars: 0 },
            { key: 's18', label: '晚间离岗', startTime: '17:30', endTime: '18:30', lateGraceMin: 30, requirePhoto: true, maxPhotos: 3, minLogChars: 15 }
          ],
          geofenceRadiusMeters: 1000, workDays: [1, 2, 3, 4, 5], holidayDates: ['2027-01-01'], weekendSafeCheckEnabled: true
        });
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'rule', msg: `新建考勤规则方案「${scheme.name}」，可在组织架构中分配给指定班级。` });
        return id;
      });
    },

    updateRules(newRules, actor = '教务管理员') {
      return mutate(state => {
        state.rules = { ...state.rules, ...newRules };
        const def = state.ruleSchemes.find(s => s.isDefault) || state.ruleSchemes[0];
        if (def) {
          if (newRules.slots) def.slots = newRules.slots;
          if (newRules.geofenceRadiusMeters) def.geofenceRadiusMeters = newRules.geofenceRadiusMeters;
          if (newRules.workDays) def.workDays = newRules.workDays;
          if (newRules.holidayDates) def.holidayDates = newRules.holidayDates;
          if (typeof newRules.weekendSafeCheckEnabled === 'boolean') def.weekendSafeCheckEnabled = newRules.weekendSafeCheckEnabled;
        }
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'rule', msg: `更新安全风控与预警参数（失联红线 ${state.rules.missingRedLineDays} 天，暗码已更新）。` });
        return state.rules;
      });
    },

    updateRiskPolicy(newPolicy, actor = '教务管理员') {
      return mutate(state => {
        state.riskPolicy = { ...state.riskPolicy, ...newPolicy };
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'rule', msg: `更新准入风险拦截词库（敏感词 ${state.riskPolicy.sensitiveKeywords.length} 条、高危区 ${state.riskPolicy.highRiskCities.length} 个）。` });
        return state.riskPolicy;
      });
    },

    updateSystemConfig(patch, actor = '教务管理员') {
      return mutate(state => {
        state.systemConfig = { ...state.systemConfig, ...patch, allowVideoUpload: false, allowStudentAIWrite: false, allowBackgroundGPS: false };
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'config', msg: `更新系统参数与合规配置（照片上限 ${state.systemConfig.maxPhotoSizeKB}KB，月度费用告警 ¥${state.systemConfig.cloudMonthlyAlertYuan}）。` });
        return state.systemConfig;
      });
    },

    getStudentEffectiveScheme(state, studentId) {
      const stu = state.students.find(s => s.id === studentId);
      const cls = stu ? state.orgClasses.find(c => c.id === stu.classId) : null;
      const scheme = cls ? state.ruleSchemes.find(sc => sc.id === cls.ruleSchemeId) : null;
      return scheme || state.ruleSchemes.find(sc => sc.isDefault) || state.ruleSchemes[0];
    },

    /* --- 5. 学生准入申报 / 打卡 / 请假 / SOS --- */
    submitInternshipApplication(studentId, payload) {
      return mutate(state => {
        const stu = state.students.find(s => s.id === studentId);
        if (!stu) return { ok: false };
        const screenRes = screenEnterprise(state, payload.enterprise, payload.city, payload.creditCode, stu, !!payload.nightShift);
        const reasons = screenRes.reasons;
        const hitAseanWhitelist = screenRes.hitAseanWhitelist;
        const hitHighRisk = reasons.some(r => r.includes('敏感') || r.includes('黑名单') || r.includes('高风险') || r.includes('未成年法定红线'));
        const cityObj = CITIES_META.find(c => c.name === payload.city);
        stu.enterprise = payload.enterprise;
        stu.creditCode = payload.creditCode || '';
        stu.city = payload.city;
        if (cityObj) { stu.province = cityObj.province; stu.adcode = cityObj.adcode; }
        stu.role = payload.role || stu.role;
        if (payload.rentAddr) stu.rentAddr = payload.rentAddr;
        if (payload.customValues) stu.customValues = { ...(stu.customValues || {}), ...payload.customValues };
        stu.riskReasons = reasons;
        stu.auditStatus = hitHighRisk ? 'leader_review' : 'pending';
        stu.whitelistBound = true;
        state.auditLogs.unshift({
          ts: nowHM(), actor: hitHighRisk ? '准入风控拦截' : '学生申报', type: hitHighRisk ? 'alert' : 'apply',
          msg: hitHighRisk ? `${stu.name} 申报「${stu.enterprise}」触发高危拦截（${reasons.join('；')}），已转分管领导复核！` : `${stu.name} 提交实习单位申报「${stu.enterprise}」，等待审核。`
        });
        if (hitAseanWhitelist) { state.auditLogs.unshift({ ts: nowHM(), actor: '东盟合作白名单引擎', type: 'apply', msg: `${stu.name} 申报「${stu.enterprise}」命中东盟口岸正规合作白名单，已自动豁免边境高危区误报。` }); }
        return { ok: true, hitHighRisk, hitAseanWhitelist, reasons, auditStatus: stu.auditStatus };
      });
    },

    auditInternship(studentId, decision, remark, actor = '教务管理员') {
      return mutate(state => {
        const stu = state.students.find(s => s.id === studentId);
        if (!stu) return false;
        stu.auditStatus = decision;
        if (decision === 'approved') stu.riskReasons = [];
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'audit', msg: `${decision === 'approved' ? '复核通过' : '驳回拦截'} ${stu.name}（${stu.enterprise}）实习申报${remark ? '：' + remark : ''}。` });
        return true;
      });
    },

    savePledgeSignature(studentId, dataUrl) {
      return mutate(state => {
        const stu = state.students.find(s => s.id === studentId);
        if (!stu) return false;
        stu.pledgeSigned = true; stu.pledgeSignDataUrl = dataUrl;
        state.auditLogs.unshift({ ts: nowHM(), actor: '事前准入电子签', type: 'sign', msg: `${stu.name} 完成《实习安全责任承诺书》手写电子签归档存证。` });
        return true;
      });
    },

    submitCheckin(studentId, slotKey, payload) {
      return mutate(state => {
        const stu = state.students.find(s => s.id === studentId);
        if (!stu) return { ok: false, msg: '学生不存在' };
        const scheme = CIGStore.getStudentEffectiveScheme(state, studentId);
        const ruleSlot = scheme.slots.find(x => x.key === slotKey) || scheme.slots[scheme.slots.length - 1];
        if (ruleSlot.requirePhoto && (!payload.photos || payload.photos.length === 0)) {
          return { ok: false, msg: `按后台规则，${ruleSlot.label}必须现场拍摄至少 1 张防伪水印照` };
        }
        if ((payload.log || '').trim().length < ruleSlot.minLogChars) {
          return { ok: false, msg: `按后台规则，${ruleSlot.label}原创日志不得少于 ${ruleSlot.minLogChars} 字` };
        }
        const distance = payload.outOfFence ? Math.max(scheme.geofenceRadiusMeters + 1200, 14200) : Math.min(120, Math.round(scheme.geofenceRadiusMeters * 0.25));
        const outOfFence = distance > scheme.geofenceRadiusMeters;
        const duressCode = (state.rules.duressCode || '青松常在').trim();
        const hitDuress = duressCode && (payload.log || '').includes(duressCode);

        stu.slots[slotKey] = hitDuress ? 'warn' : (outOfFence ? 'field' : 'ok');
        stu.distanceMeters = distance;
        stu.photoTime = `${nowFull()}:08`;
        stu.photoSize = `${payload.photos && payload.photos[0] ? payload.photos[0].sizeKB : 228}KB`;
        stu.log = hitDuress ? payload.log.replace(duressCode, '').trim() || '今日协助整理现场物料清单，一切顺利。' : payload.log.trim();
        stu.checkAddr = outOfFence ? `${stu.city}市外勤异常点（距围栏 ${(distance / 1000).toFixed(1)}km）` : `${stu.city}市报备企业电子围栏内`;

        if (hitDuress) {
          stu.safety = 'red';
          const newId = `ALT-1211-${String(state.alerts.length + 1).padStart(2, '0')}`;
          state.alerts.unshift({
            id: newId, level: 'red', status: 'active', shortTag: '暗码求助',
            studentId: stu.id, college: stu.college, city: stu.city,
            ruleName: '防挟持隐蔽安全暗码求助', time: nowHM(),
            summary: `【实时捕获】${stu.name} 在 ${ruleSlot.label} 日志中触发学校预设暗码【${duressCode}】，前端已伪装“打卡成功”，请立即秘密核实！`,
            detailLoc: stu.checkAddr, supervisedBy: '', supervisedNote: '', supervisedAt: '', disposalAction: '', disposalNote: '', closedAt: ''
          });
          state.auditLogs.unshift({ ts: nowHM(), actor: '静默暗码引擎', type: 'alert', msg: `静默捕获 ${stu.name} 触发暗码，生成红色高危工单 ${newId} 并推送班主任与驾驶舱。` });
          return { ok: true, silentDuress: true, alertId: newId };
        }
        state.auditLogs.unshift({ ts: nowHM(), actor: '考勤打卡', type: 'checkin', msg: `${stu.name} 完成 ${ruleSlot.label} 打卡（距围栏 ${distance}m，水印照 ${stu.photoSize}）。` });
        return { ok: true, silentDuress: false };
      });
    },

    submitWeekendSafe(studentId) {
      return mutate(state => {
        const stu = state.students.find(s => s.id === studentId);
        if (!stu) return false;
        stu.weekendSafeDone = true;
        state.auditLogs.unshift({ ts: nowHM(), actor: '休假报平安', type: 'checkin', msg: `${stu.name} 完成休假日 1 秒轻量报平安。` });
        return true;
      });
    },

    triggerSOS(studentId, type, note) {
      return mutate(state => {
        const stu = state.students.find(s => s.id === studentId);
        if (!stu) return null;
        stu.safety = 'red';
        const newId = `ALT-1211-${String(state.alerts.length + 1).padStart(2, '0')}`;
        state.alerts.unshift({
          id: newId, level: 'red', status: 'active', shortTag: '一键 SOS',
          studentId: stu.id, college: stu.college, city: stu.city, ruleName: '一键 SOS 紧急人身求助', time: nowHM(),
          summary: `【实时 SOS】${type}${note ? '：' + note : ''}。已携带精确 GPS 与家长联系方式直达应急席。`,
          detailLoc: `${stu.checkAddr}（${stu.gps}）`, supervisedBy: '', supervisedNote: '', supervisedAt: '', disposalAction: '', disposalNote: '', closedAt: ''
        });
        state.auditLogs.unshift({ ts: nowHM(), actor: '一键 SOS 应急席', type: 'alert', msg: `${stu.name} 触发红色 SOS（${type}），工单 ${newId} 已同步班主任与驾驶舱！` });
        return newId;
      });
    },

    superviseAlert(alertId, note, actor = '科部分管领导') {
      return mutate(state => {
        const a = state.alerts.find(x => x.id === alertId);
        if (!a) return false;
        a.supervisedBy = actor; a.supervisedNote = note || '请班主任立即核实并销号！'; a.supervisedAt = nowHM();
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'supervise', msg: `在领导驾驶舱对预警 ${a.id} 发起督办：${a.supervisedNote}` });
        return true;
      });
    },

    closeAlert(alertId, action, note, actor = '班主任') {
      return mutate(state => {
        const a = state.alerts.find(x => x.id === alertId);
        if (!a) return false;
        a.status = 'closed'; a.shortTag = '已销号'; a.disposalAction = action; a.disposalNote = note; a.closedAt = nowFull();
        const stu = state.students.find(s => s.id === a.studentId);
        if (stu && !state.alerts.some(x => x.studentId === stu.id && x.status === 'active')) stu.safety = 'safe';
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'close', msg: `完成预警 ${a.id}（${stu ? stu.name : ''}）核实销号：${action}` });
        return true;
      });
    },

    decryptContact(studentId, actor, reason) {
      return mutate(state => {
        if (!state.decryptedStudentIds.includes(studentId)) state.decryptedStudentIds.push(studentId);
        const stu = state.students.find(s => s.id === studentId);
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'decrypt', msg: `应急解密查看 ${stu ? stu.name : studentId} 家长手机与租住地（事由：${reason}）。` });
        return true;
      });
    },

    submitLeave(payload) {
      return mutate(state => {
        const stu = state.students.find(s => s.id === payload.studentId);
        if (!stu) return false;
        state.leaves.unshift({ id: `LV-1211-${String(state.leaves.length + 1).padStart(2, '0')}`, studentId: stu.id, studentName: stu.name, className: stu.className, counselor: stu.counselor, type: payload.type, dateRange: payload.dateRange, reason: payload.reason, status: 'pending', rejectReason: '' });
        state.auditLogs.unshift({ ts: nowHM(), actor: '事务申报', type: 'leave', msg: `${stu.name} 提交「${payload.type}」（${payload.dateRange}）。` });
        return true;
      });
    },

    auditLeave(leaveId, decision, rejectReason, actor = '班主任') {
      return mutate(state => {
        const lv = state.leaves.find(x => x.id === leaveId);
        if (!lv) return false;
        lv.status = decision; lv.rejectReason = rejectReason || '';
        if (decision === 'approved') {
          const stu = state.students.find(s => s.id === lv.studentId);
          if (stu && lv.type.includes('假')) stu.slots = { s9: 'leave', s12: 'leave', s18: 'leave' };
        }
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'leave', msg: `${decision === 'approved' ? '批准' : '退回'} ${lv.studentName}「${lv.type}」。` });
        return true;
      });
    },

    dispatchRollCall(preset, actor = '校/科部分管领导') {
      return mutate(state => {
        const total = CITIES_META.filter(c => preset.cities.includes(c.name)).reduce((s, c) => s + c.baseCount, 0) || 40;
        state.rollCall = { active: true, id: `RC-${Date.now().toString().slice(-5)}`, title: preset.title, level: preset.short || preset.level || '应急点名', cities: preset.cities, template: preset.template, totalCount: total, confirmedCount: Math.round(total * 0.45), confirmedStudentIds: [], dispatchedAt: nowHM() };
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'rollcall', msg: `向 ${preset.cities.join('、')} 共 ${total} 名学生下发「${state.rollCall.level}」定向报平安。` });
        return state.rollCall;
      });
    },

    confirmRollCallSafe(studentId) {
      return mutate(state => {
        if (!state.rollCall || !state.rollCall.active) return false;
        if (!state.rollCall.confirmedStudentIds.includes(studentId)) {
          state.rollCall.confirmedStudentIds.push(studentId);
          state.rollCall.confirmedCount = Math.min(state.rollCall.totalCount, state.rollCall.confirmedCount + 1);
        }
        const stu = state.students.find(s => s.id === studentId);
        state.auditLogs.unshift({ ts: nowHM(), actor: '1秒报平安', type: 'rollcall', msg: `${stu ? stu.name : studentId} 已确认「${state.rollCall.level}」安全回执。` });
        return true;
      });
    },

    addVisit(visit) {
      return mutate(state => {
        state.visits.unshift({ id: `VIS-${Date.now().toString().slice(-4)}`, date: '2026-12-11', ...visit });
        state.auditLogs.unshift({ ts: nowHM(), actor: visit.counselor || '班主任', type: 'visit', msg: `登记「${visit.mode}」巡访留痕：${visit.target}。` });
        return true;
      });
    },

    updateEduMapping(mapping, actor = '教务管理员') {
      return mutate(state => {
        state.eduMapping = mapping;
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'config', msg: `更新自治区教育厅标准导出映射配置（启用 ${mapping.filter(m => m.enabled).length} 列）。` });
        return true;
      });
    },

    computeTotalScore(state, stu) {
      const w = (state && state.systemConfig && state.systemConfig.evalWeights) || { attendance: 40, log: 30, mentor: 30 };
      const att = Number(stu.attendanceRate) || 0;
      const lg = Number(stu.logScore) || 88;
      const mt = stu.mentorEvalDone ? (Number(stu.mentorScore) || 0) : 0;
      const raw = stu.mentorEvalDone
        ? (att * w.attendance + lg * w.log + mt * w.mentor) / Math.max(1, (w.attendance + w.log + w.mentor))
        : (att * w.attendance + lg * w.log) / Math.max(1, (w.attendance + w.log));
      const score = Number(raw.toFixed(1));
      const grade = !stu.mentorEvalDone ? '待企业评定' : (score >= 90 ? '优秀' : score >= 80 ? '良好' : score >= 60 ? '合格' : '不合格');
      return { score, grade, att, lg, mt, weights: w };
    },

    submitParentConsent(studentId, signerName, signDataUrl) {
      return mutate(state => {
        const stu = state.students.find(s => s.id === studentId);
        if (!stu) return false;
        stu.parentConsentSigned = true;
        stu.parentConsentSigner = signerName || stu.parentName;
        stu.parentConsentAt = nowFull();
        if (signDataUrl) stu.parentSignDataUrl = signDataUrl;
        state.auditLogs.unshift({ ts: nowHM(), actor: '家长微信电子签', type: 'sign', msg: `${stu.name} 监护人「${stu.parentConsentSigner}」免登录手写签署《家长知情同意书》归档成功。` });
        return true;
      });
    },

    toggleTripartite(studentId, signed, actor = '班主任核验') {
      return mutate(state => {
        const stu = state.students.find(s => s.id === studentId);
        if (!stu) return false;
        stu.tripartiteSigned = !!signed;
        stu.tripartiteNo = signed ? `GXHQ-2026-${stu.id.slice(-4)}` : '';
        state.auditLogs.unshift({ ts: nowHM(), actor, type: 'sign', msg: `${signed ? '归档核验通过' : '标记缺失'} ${stu.name}《岗位实习三方协议》。` });
        return true;
      });
    },

    submitMentorEvaluation(studentId, payload) {
      return mutate(state => {
        const stu = state.students.find(s => s.id === studentId);
        if (!stu) return false;
        stu.mentorEvalDone = true;
        stu.mentorScore = Number(payload.score) || 92;
        stu.mentorName = payload.mentorName || stu.mentorName || '企业带教导师';
        stu.mentorTags = Array.isArray(payload.tags) && payload.tags.length ? payload.tags : ['出勤守时', '技能达标', '服从管理'];
        stu.mentorComment = payload.comment || '该生在岗实习期间遵守规章制度，圆满完成岗位实践任务。';
        stu.mentorEvalAt = nowFull();
        state.auditLogs.unshift({ ts: nowHM(), actor: '企业导师扫码评定', type: 'eval', msg: `${stu.enterprise}「${stu.mentorName}」免注册完成 ${stu.name} 岗位实习评分（${stu.mentorScore} 分）。` });
        return true;
      });
    },

    logExport(actor, desc) {
      return mutate(state => { state.auditLogs.unshift({ ts: nowHM(), actor, type: 'export', msg: desc }); });
    }
  };

  global.CIGStore = CIGStore;
})(window);
