import type {CityLocation} from '../types';

export const CITIES: CityLocation[] = [
  // النجف الأشرف وأقضيتها
  {id: 'najaf', name: 'النجف الأشرف', governorate: 'محافظة النجف الأشرف', country: 'العراق', latitude: 31.9959, longitude: 44.3148, timezone: 'Asia/Baghdad'},
  {id: 'kufa', name: 'قضاء الكوفة', governorate: 'محافظة النجف الأشرف', country: 'العراق', latitude: 32.0297, longitude: 44.4008, timezone: 'Asia/Baghdad'},
  {id: 'manathera', name: 'قضاء المناذرة', governorate: 'محافظة النجف الأشرف', country: 'العراق', latitude: 31.9086, longitude: 44.4872, timezone: 'Asia/Baghdad'},
  {id: 'mishkhab', name: 'قضاء المشخاب', governorate: 'محافظة النجف الأشرف', country: 'العراق', latitude: 31.8108, longitude: 44.4961, timezone: 'Asia/Baghdad'},
  {id: 'haydariya', name: 'ناحية الحيدرية', governorate: 'محافظة النجف الأشرف', country: 'العراق', latitude: 32.2731, longitude: 44.205, timezone: 'Asia/Baghdad'},
  {id: 'abbasiya', name: 'ناحية العباسية', governorate: 'محافظة النجف الأشرف', country: 'العراق', latitude: 32.0739, longitude: 44.4422, timezone: 'Asia/Baghdad'},

  // كربلاء المقدسة وأقضيتها
  {id: 'karbala', name: 'كربلاء المقدسة', governorate: 'محافظة كربلاء المقدسة', country: 'العراق', latitude: 32.616, longitude: 44.0249, timezone: 'Asia/Baghdad'},
  {id: 'hindiya', name: 'قضاء الهندية (طويريج)', governorate: 'محافظة كربلاء المقدسة', country: 'العراق', latitude: 32.5439, longitude: 44.2228, timezone: 'Asia/Baghdad'},
  {id: 'ain-tamur', name: 'قضاء عين التمر', governorate: 'محافظة كربلاء المقدسة', country: 'العراق', latitude: 32.5597, longitude: 43.495, timezone: 'Asia/Baghdad'},
  {id: 'hurr-karbala', name: 'ناحية الحر', governorate: 'محافظة كربلاء المقدسة', country: 'العراق', latitude: 32.6128, longitude: 43.9636, timezone: 'Asia/Baghdad'},
  {id: 'husayniya-karbala', name: 'ناحية الحسينية', governorate: 'محافظة كربلاء المقدسة', country: 'العراق', latitude: 32.6833, longitude: 44.1167, timezone: 'Asia/Baghdad'},
  {id: 'jadwal-gharbi', name: 'ناحية الجدول الغربي', governorate: 'محافظة كربلاء المقدسة', country: 'العراق', latitude: 32.5236, longitude: 44.1606, timezone: 'Asia/Baghdad'},

  // بغداد وأقضيتها
  {id: 'baghdad', name: 'بغداد (المركز)', governorate: 'محافظة بغداد', country: 'العراق', latitude: 33.3152, longitude: 44.3661, timezone: 'Asia/Baghdad'},
  {id: 'kadhimiya', name: 'قضاء الكاظمية', governorate: 'محافظة بغداد', country: 'العراق', latitude: 33.38, longitude: 44.3375, timezone: 'Asia/Baghdad'},
  {id: 'adhamiya', name: 'قضاء الأعظمية', governorate: 'محافظة بغداد', country: 'العراق', latitude: 33.3728, longitude: 44.3669, timezone: 'Asia/Baghdad'},
  {id: 'sadr-city', name: 'مدينة الصدر', governorate: 'محافظة بغداد', country: 'العراق', latitude: 33.3869, longitude: 44.4586, timezone: 'Asia/Baghdad'},
  {id: 'mahmudiya', name: 'قضاء المحمودية', governorate: 'محافظة بغداد', country: 'العراق', latitude: 33.0622, longitude: 44.3653, timezone: 'Asia/Baghdad'},
  {id: 'abu-ghraib', name: 'قضاء أبو غريب', governorate: 'محافظة بغداد', country: 'العراق', latitude: 33.3056, longitude: 44.1847, timezone: 'Asia/Baghdad'},
  {id: 'madain', name: 'قضاء المدائن (سلمان باك)', governorate: 'محافظة بغداد', country: 'العراق', latitude: 33.1039, longitude: 44.5819, timezone: 'Asia/Baghdad'},
  {id: 'taji', name: 'قضاء التاجي', governorate: 'محافظة بغداد', country: 'العراق', latitude: 33.5294, longitude: 44.2775, timezone: 'Asia/Baghdad'},
  {id: 'tarmiya', name: 'قضاء الطارمية', governorate: 'محافظة بغداد', country: 'العراق', latitude: 33.6686, longitude: 44.3917, timezone: 'Asia/Baghdad'},
  {id: 'husayniya-baghdad', name: 'قضاء الزوراء (الحسينية)', governorate: 'محافظة بغداد', country: 'العراق', latitude: 33.5106, longitude: 44.4264, timezone: 'Asia/Baghdad'},

  // البصرة وأقضيتها
  {id: 'basra', name: 'البصرة (المركز)', governorate: 'محافظة البصرة', country: 'العراق', latitude: 30.5085, longitude: 47.7804, timezone: 'Asia/Baghdad'},
  {id: 'zubair', name: 'قضاء الزبير', governorate: 'محافظة البصرة', country: 'العراق', latitude: 30.3919, longitude: 47.7014, timezone: 'Asia/Baghdad'},
  {id: 'abu-al-khasib', name: 'قضاء أبو الخصيب', governorate: 'محافظة البصرة', country: 'العراق', latitude: 30.4539, longitude: 47.9886, timezone: 'Asia/Baghdad'},
  {id: 'fao', name: 'قضاء الفاو', governorate: 'محافظة البصرة', country: 'العراق', latitude: 29.9742, longitude: 48.4731, timezone: 'Asia/Baghdad'},
  {id: 'shatt-al-arab', name: 'قضاء شط العرب', governorate: 'محافظة البصرة', country: 'العراق', latitude: 30.5458, longitude: 47.8781, timezone: 'Asia/Baghdad'},
  {id: 'qurna', name: 'قضاء القرنة', governorate: 'محافظة البصرة', country: 'العراق', latitude: 31.0156, longitude: 47.4306, timezone: 'Asia/Baghdad'},
  {id: 'midaina', name: 'قضاء المدينة', governorate: 'محافظة البصرة', country: 'العراق', latitude: 30.9592, longitude: 47.2747, timezone: 'Asia/Baghdad'},
  {id: 'umm-qasr', name: 'ناحية أم قصر', governorate: 'محافظة البصرة', country: 'العراق', latitude: 30.0361, longitude: 47.9347, timezone: 'Asia/Baghdad'},

  // ذي قار (الناصرية) وأقضيتها
  {id: 'nasiriyah', name: 'الناصرية (المركز)', governorate: 'محافظة ذي قار', country: 'العراق', latitude: 31.058, longitude: 46.2573, timezone: 'Asia/Baghdad'},
  {id: 'shatra', name: 'قضاء الشطرة', governorate: 'محافظة ذي قار', country: 'العراق', latitude: 31.4091, longitude: 46.1728, timezone: 'Asia/Baghdad'},
  {id: 'suq-al-shuyukh', name: 'قضاء سوق الشيوخ', governorate: 'محافظة ذي قار', country: 'العراق', latitude: 30.8925, longitude: 46.4633, timezone: 'Asia/Baghdad'},
  {id: 'rifai', name: 'قضاء الرفاعي', governorate: 'محافظة ذي قار', country: 'العراق', latitude: 31.7208, longitude: 46.1086, timezone: 'Asia/Baghdad'},
  {id: 'chibayish', name: 'قضاء الجبايش', governorate: 'محافظة ذي قار', country: 'العراق', latitude: 30.9594, longitude: 47.0156, timezone: 'Asia/Baghdad'},
  {id: 'gharraf', name: 'قضاء الغراف', governorate: 'محافظة ذي قار', country: 'العراق', latitude: 31.3075, longitude: 46.2389, timezone: 'Asia/Baghdad'},
  {id: 'al-nasr', name: 'قضاء النصر', governorate: 'محافظة ذي قار', country: 'العراق', latitude: 31.5194, longitude: 46.1558, timezone: 'Asia/Baghdad'},
  {id: 'dawayah', name: 'قضاء الدواية', governorate: 'محافظة ذي قار', country: 'العراق', latitude: 31.3833, longitude: 46.3944, timezone: 'Asia/Baghdad'},
  {id: 'qalat-sukkar', name: 'قضاء قلعة سكر', governorate: 'محافظة ذي قار', country: 'العراق', latitude: 31.8606, longitude: 46.0689, timezone: 'Asia/Baghdad'},
  {id: 'fajr-dhiqar', name: 'قضاء الفجر', governorate: 'محافظة ذي قار', country: 'العراق', latitude: 31.9817, longitude: 45.9519, timezone: 'Asia/Baghdad'},

  // ميسان (العمارة) وأقضيتها
  {id: 'amarah', name: 'العمارة (المركز)', governorate: 'محافظة ميسان', country: 'العراق', latitude: 31.8356, longitude: 47.1447, timezone: 'Asia/Baghdad'},
  {id: 'majar-al-kabir', name: 'قضاء المجر الكبير', governorate: 'محافظة ميسان', country: 'العراق', latitude: 31.5892, longitude: 47.1528, timezone: 'Asia/Baghdad'},
  {id: 'ali-al-gharbi', name: 'قضاء علي الغربي', governorate: 'محافظة ميسان', country: 'العراق', latitude: 32.4619, longitude: 46.6875, timezone: 'Asia/Baghdad'},
  {id: 'kahla', name: 'قضاء الكحلاء', governorate: 'محافظة ميسان', country: 'العراق', latitude: 31.6781, longitude: 47.2797, timezone: 'Asia/Baghdad'},
  {id: 'qalat-salih', name: 'قضاء قلعة صالح', governorate: 'محافظة ميسان', country: 'العراق', latitude: 31.5228, longitude: 47.2792, timezone: 'Asia/Baghdad'},
  {id: 'maymuna', name: 'قضاء الميمونة', governorate: 'محافظة ميسان', country: 'العراق', latitude: 31.6817, longitude: 46.9681, timezone: 'Asia/Baghdad'},
  {id: 'ali-al-sharqi', name: 'ناحية علي الشرقي', governorate: 'محافظة ميسان', country: 'العراق', latitude: 32.1628, longitude: 46.8439, timezone: 'Asia/Baghdad'},

  // واسط (الكوت) وأقضيتها
  {id: 'kut', name: 'الكوت (المركز)', governorate: 'محافظة واسط', country: 'العراق', latitude: 32.5128, longitude: 45.8182, timezone: 'Asia/Baghdad'},
  {id: 'suwaira', name: 'قضاء الصويرة', governorate: 'محافظة واسط', country: 'العراق', latitude: 32.9256, longitude: 44.7758, timezone: 'Asia/Baghdad'},
  {id: 'hay', name: 'قضاء الحي', governorate: 'محافظة واسط', country: 'العراق', latitude: 32.1742, longitude: 46.0433, timezone: 'Asia/Baghdad'},
  {id: 'aziziya', name: 'قضاء العزيزية', governorate: 'محافظة واسط', country: 'العراق', latitude: 32.9094, longitude: 45.0636, timezone: 'Asia/Baghdad'},
  {id: 'numaniya', name: 'قضاء النعمانية', governorate: 'محافظة واسط', country: 'العراق', latitude: 32.5561, longitude: 45.4125, timezone: 'Asia/Baghdad'},
  {id: 'badra', name: 'قضاء بدرة', governorate: 'محافظة واسط', country: 'العراق', latitude: 33.1208, longitude: 45.9333, timezone: 'Asia/Baghdad'},
  {id: 'muwafaqiya', name: 'قضاء الموفقية', governorate: 'محافظة واسط', country: 'العراق', latitude: 32.2783, longitude: 46.0089, timezone: 'Asia/Baghdad'},

  // بابل (الحلة) وأقضيتها
  {id: 'hillah', name: 'الحلة (المركز)', governorate: 'محافظة بابل', country: 'العراق', latitude: 32.4722, longitude: 44.4217, timezone: 'Asia/Baghdad'},
  {id: 'musayyib', name: 'قضاء المسيب', governorate: 'محافظة بابل', country: 'العراق', latitude: 32.7789, longitude: 44.29, timezone: 'Asia/Baghdad'},
  {id: 'mahawil', name: 'قضاء المحاويل', governorate: 'محافظة بابل', country: 'العراق', latitude: 32.6561, longitude: 44.4053, timezone: 'Asia/Baghdad'},
  {id: 'hashimiya', name: 'قضاء الهاشمية', governorate: 'محافظة بابل', country: 'العراق', latitude: 32.3694, longitude: 44.6611, timezone: 'Asia/Baghdad'},
  {id: 'qasim', name: 'قضاء القاسم', governorate: 'محافظة بابل', country: 'العراق', latitude: 32.2978, longitude: 44.6828, timezone: 'Asia/Baghdad'},
  {id: 'hamza-gharbi', name: 'قضاء الحمزة الغربي (المدحتية)', governorate: 'محافظة بابل', country: 'العراق', latitude: 32.3931, longitude: 44.6719, timezone: 'Asia/Baghdad'},
  {id: 'kifl', name: 'قضاء الكفل', governorate: 'محافظة بابل', country: 'العراق', latitude: 32.2261, longitude: 44.3758, timezone: 'Asia/Baghdad'},
  {id: 'iskandariya', name: 'قضاء الإسكندرية', governorate: 'محافظة بابل', country: 'العراق', latitude: 32.8886, longitude: 44.3469, timezone: 'Asia/Baghdad'},
  {id: 'saddat-hindiya', name: 'ناحية سدة الهندية', governorate: 'محافظة بابل', country: 'العراق', latitude: 32.7128, longitude: 44.2681, timezone: 'Asia/Baghdad'},

  // القادسية (الديوانية) وأقضيتها
  {id: 'diwaniyah', name: 'الديوانية (المركز)', governorate: 'محافظة الديوانية', country: 'العراق', latitude: 31.9929, longitude: 44.9255, timezone: 'Asia/Baghdad'},
  {id: 'afak', name: 'قضاء عفك', governorate: 'محافظة الديوانية', country: 'العراق', latitude: 32.0631, longitude: 45.2494, timezone: 'Asia/Baghdad'},
  {id: 'shamiya', name: 'قضاء الشامية', governorate: 'محافظة الديوانية', country: 'العراق', latitude: 31.9628, longitude: 44.6011, timezone: 'Asia/Baghdad'},
  {id: 'hamza-diwaniyah', name: 'قضاء الحمزة الشرقي', governorate: 'محافظة الديوانية', country: 'العراق', latitude: 31.7278, longitude: 44.9786, timezone: 'Asia/Baghdad'},
  {id: 'ghamas', name: 'قضاء غماس', governorate: 'محافظة الديوانية', country: 'العراق', latitude: 31.7447, longitude: 44.6186, timezone: 'Asia/Baghdad'},
  {id: 'daghara', name: 'قضاء الدغارة', governorate: 'محافظة الديوانية', country: 'العراق', latitude: 32.1422, longitude: 44.9286, timezone: 'Asia/Baghdad'},

  // المثنى (السماوة) وأقضيتها
  {id: 'samawah', name: 'السماوة (المركز)', governorate: 'محافظة المثنى', country: 'العراق', latitude: 31.3189, longitude: 45.2806, timezone: 'Asia/Baghdad'},
  {id: 'rumaitha', name: 'قضاء الرميثة', governorate: 'محافظة المثنى', country: 'العراق', latitude: 31.5283, longitude: 45.2039, timezone: 'Asia/Baghdad'},
  {id: 'khidr', name: 'قضاء الخضر', governorate: 'محافظة المثنى', country: 'العراق', latitude: 31.1992, longitude: 45.515, timezone: 'Asia/Baghdad'},
  {id: 'salman', name: 'قضاء السلمان', governorate: 'محافظة المثنى', country: 'العراق', latitude: 30.5067, longitude: 44.5419, timezone: 'Asia/Baghdad'},
  {id: 'warka', name: 'قضاء الوركاء', governorate: 'محافظة المثنى', country: 'العراق', latitude: 31.3917, longitude: 45.5417, timezone: 'Asia/Baghdad'},

  // ديالى وأقضيتها
  {id: 'baqubah', name: 'بعقوبة (المركز)', governorate: 'محافظة ديالى', country: 'العراق', latitude: 33.7481, longitude: 44.6442, timezone: 'Asia/Baghdad'},
  {id: 'khalis', name: 'قضاء الخالص', governorate: 'محافظة ديالى', country: 'العراق', latitude: 33.8164, longitude: 44.5342, timezone: 'Asia/Baghdad'},
  {id: 'muqdadiya', name: 'قضاء المقدادية', governorate: 'محافظة ديالى', country: 'العراق', latitude: 33.9786, longitude: 44.9369, timezone: 'Asia/Baghdad'},
  {id: 'khanaqin', name: 'قضاء خانقين', governorate: 'محافظة ديالى', country: 'العراق', latitude: 34.3489, longitude: 45.3908, timezone: 'Asia/Baghdad'},
  {id: 'balad-ruz', name: 'قضاء بلدروز', governorate: 'محافظة ديالى', country: 'العراق', latitude: 33.6964, longitude: 45.0772, timezone: 'Asia/Baghdad'},
  {id: 'kifri', name: 'قضاء كفري', governorate: 'محافظة ديالى', country: 'العراق', latitude: 34.6928, longitude: 44.9606, timezone: 'Asia/Baghdad'},
  {id: 'mandali', name: 'قضاء مندلي', governorate: 'محافظة ديالى', country: 'العراق', latitude: 33.7478, longitude: 45.5542, timezone: 'Asia/Baghdad'},

  // صلاح الدين وأقضيتها
  {id: 'samarra', name: 'قضاء سامراء', governorate: 'محافظة صلاح الدين', country: 'العراق', latitude: 34.1983, longitude: 43.8742, timezone: 'Asia/Baghdad'},
  {id: 'balad', name: 'قضاء بلد', governorate: 'محافظة صلاح الدين', country: 'العراق', latitude: 34.0147, longitude: 44.1453, timezone: 'Asia/Baghdad'},
  {id: 'dujail', name: 'قضاء الدجيل', governorate: 'محافظة صلاح الدين', country: 'العراق', latitude: 33.8467, longitude: 44.2344, timezone: 'Asia/Baghdad'},
  {id: 'tikrit', name: 'تكريت (المركز)', governorate: 'محافظة صلاح الدين', country: 'العراق', latitude: 34.6119, longitude: 43.6797, timezone: 'Asia/Baghdad'},
  {id: 'tuz-khurmatu', name: 'قضاء طوزخورماتو', governorate: 'محافظة صلاح الدين', country: 'العراق', latitude: 34.8881, longitude: 44.6331, timezone: 'Asia/Baghdad'},
  {id: 'baiji', name: 'قضاء بيجي', governorate: 'محافظة صلاح الدين', country: 'العراق', latitude: 34.9292, longitude: 43.4931, timezone: 'Asia/Baghdad'},
  {id: 'shirqat', name: 'قضاء الشرقاط', governorate: 'محافظة صلاح الدين', country: 'العراق', latitude: 35.515, longitude: 43.2261, timezone: 'Asia/Baghdad'},

  // كركوك وأقضيتها
  {id: 'kirkuk', name: 'كركوك (المركز)', governorate: 'محافظة كركوك', country: 'العراق', latitude: 35.4681, longitude: 44.3922, timezone: 'Asia/Baghdad'},
  {id: 'daquq', name: 'قضاء داقوق', governorate: 'محافظة كركوك', country: 'العراق', latitude: 35.1408, longitude: 44.4556, timezone: 'Asia/Baghdad'},
  {id: 'hawija', name: 'قضاء الحويجة', governorate: 'محافظة كركوك', country: 'العراق', latitude: 35.3247, longitude: 43.7736, timezone: 'Asia/Baghdad'},
  {id: 'dibis', name: 'قضاء الدبس', governorate: 'محافظة كركوك', country: 'العراق', latitude: 35.6914, longitude: 44.0706, timezone: 'Asia/Baghdad'},
  {id: 'taza', name: 'ناحية تازة خورماتو', governorate: 'محافظة كركوك', country: 'العراق', latitude: 35.3136, longitude: 44.3319, timezone: 'Asia/Baghdad'},

  // نينوى (الموصل) وأقضيتها
  {id: 'mosul', name: 'الموصل (المركز)', governorate: 'محافظة نينوى', country: 'العراق', latitude: 36.335, longitude: 43.1189, timezone: 'Asia/Baghdad'},
  {id: 'tal-afar', name: 'قضاء تلعفر', governorate: 'محافظة نينوى', country: 'العراق', latitude: 36.3742, longitude: 42.4486, timezone: 'Asia/Baghdad'},
  {id: 'hamdaniya', name: 'قضاء الحمدانية', governorate: 'محافظة نينوى', country: 'العراق', latitude: 36.2714, longitude: 43.3775, timezone: 'Asia/Baghdad'},
  {id: 'tel-keif', name: 'قضاء تلكيف', governorate: 'محافظة نينوى', country: 'العراق', latitude: 36.4914, longitude: 43.1225, timezone: 'Asia/Baghdad'},
  {id: 'sinjar', name: 'قضاء سنجار', governorate: 'محافظة نينوى', country: 'العراق', latitude: 36.3208, longitude: 41.8764, timezone: 'Asia/Baghdad'},
  {id: 'shaikhan', name: 'قضاء الشيخان', governorate: 'محافظة نينوى', country: 'العراق', latitude: 36.6961, longitude: 43.3536, timezone: 'Asia/Baghdad'},

  // الأنبار وأقضيتها
  {id: 'ramadi', name: 'الرمادي (المركز)', governorate: 'محافظة الأنبار', country: 'العراق', latitude: 33.425, longitude: 43.2994, timezone: 'Asia/Baghdad'},
  {id: 'fallujah', name: 'قضاء الفلوجة', governorate: 'محافظة الأنبار', country: 'العراق', latitude: 33.3491, longitude: 43.786, timezone: 'Asia/Baghdad'},
  {id: 'hit', name: 'قضاء هيت', governorate: 'محافظة الأنبار', country: 'العراق', latitude: 33.6367, longitude: 42.8272, timezone: 'Asia/Baghdad'},
  {id: 'haditha', name: 'قضاء حديثة', governorate: 'محافظة الأنبار', country: 'العراق', latitude: 34.1397, longitude: 42.3772, timezone: 'Asia/Baghdad'},
  {id: 'qaim', name: 'قضاء القائم', governorate: 'محافظة الأنبار', country: 'العراق', latitude: 34.3908, longitude: 41.0086, timezone: 'Asia/Baghdad'},
  {id: 'rutba', name: 'قضاء الرطبة', governorate: 'محافظة الأنبار', country: 'العراق', latitude: 33.0381, longitude: 40.2847, timezone: 'Asia/Baghdad'},

  // إقليم كردستان (أربيل، السليمانية، دهوك)
  {id: 'erbil', name: 'أربيل (المركز)', governorate: 'محافظة أربيل', country: 'العراق', latitude: 36.1911, longitude: 44.0092, timezone: 'Asia/Baghdad'},
  {id: 'soran', name: 'قضاء سوران', governorate: 'محافظة أربيل', country: 'العراق', latitude: 36.6531, longitude: 44.5442, timezone: 'Asia/Baghdad'},
  {id: 'shaqlawa', name: 'قضاء شقلاوة', governorate: 'محافظة أربيل', country: 'العراق', latitude: 36.4044, longitude: 44.3247, timezone: 'Asia/Baghdad'},
  {id: 'sulaymaniyah', name: 'السليمانية (المركز)', governorate: 'محافظة السليمانية', country: 'العراق', latitude: 35.5613, longitude: 45.4304, timezone: 'Asia/Baghdad'},
  {id: 'halabja', name: 'قضاء حلبجة', governorate: 'محافظة السليمانية', country: 'العراق', latitude: 35.1778, longitude: 45.9861, timezone: 'Asia/Baghdad'},
  {id: 'kalar', name: 'قضاء كلار', governorate: 'محافظة السليمانية', country: 'العراق', latitude: 34.6292, longitude: 45.3228, timezone: 'Asia/Baghdad'},
  {id: 'ranya', name: 'قضاء رانية', governorate: 'محافظة السليمانية', country: 'العراق', latitude: 36.2553, longitude: 44.8819, timezone: 'Asia/Baghdad'},
  {id: 'duhok', name: 'دهوك (المركز)', governorate: 'محافظة دهوك', country: 'العراق', latitude: 36.8669, longitude: 42.9885, timezone: 'Asia/Baghdad'},
  {id: 'zakho', name: 'قضاء زاخو', governorate: 'محافظة دهوك', country: 'العراق', latitude: 37.1436, longitude: 42.6819, timezone: 'Asia/Baghdad'},
  {id: 'aqrah', name: 'قضاء عقرة', governorate: 'محافظة دهوك', country: 'العراق', latitude: 36.7417, longitude: 43.8933, timezone: 'Asia/Baghdad'},

  // إيران
  {id: 'qom', name: 'قم المقدسة', governorate: 'إيران', country: 'إيران', latitude: 34.6416, longitude: 50.8746, timezone: 'Asia/Tehran'},
  {id: 'mashhad', name: 'مشهد المقدسة', governorate: 'إيران', country: 'إيران', latitude: 36.2605, longitude: 59.6168, timezone: 'Asia/Tehran'},
  {id: 'tehran', name: 'طهران', governorate: 'إيران', country: 'إيران', latitude: 35.6892, longitude: 51.389, timezone: 'Asia/Tehran'},
  {id: 'isfahan', name: 'أصفهان', governorate: 'إيران', country: 'إيران', latitude: 32.6546, longitude: 51.668, timezone: 'Asia/Tehran'},
  {id: 'ahvaz', name: 'الأهواز', governorate: 'إيران', country: 'إيران', latitude: 31.3183, longitude: 48.6706, timezone: 'Asia/Tehran'},
  {id: 'abadan', name: 'عبادان', governorate: 'إيران', country: 'إيران', latitude: 30.3392, longitude: 48.3043, timezone: 'Asia/Tehran'},

  // لبنان
  {id: 'beirut', name: 'بيروت', governorate: 'لبنان', country: 'لبنان', latitude: 33.8938, longitude: 35.5018, timezone: 'Asia/Beirut'},
  {id: 'tyre', name: 'صور', governorate: 'لبنان', country: 'لبنان', latitude: 33.2705, longitude: 35.2038, timezone: 'Asia/Beirut'},
  {id: 'sidon', name: 'صيدا', governorate: 'لبنان', country: 'لبنان', latitude: 33.5571, longitude: 35.3729, timezone: 'Asia/Beirut'},
  {id: 'nabatieh', name: 'النبطية', governorate: 'لبنان', country: 'لبنان', latitude: 33.3772, longitude: 35.4836, timezone: 'Asia/Beirut'},
  {id: 'baalbek', name: 'بعلبك', governorate: 'لبنان', country: 'لبنان', latitude: 34.0047, longitude: 36.211, timezone: 'Asia/Beirut'},

  // دول الخليج والعالم العربي والعالم
  {id: 'manama', name: 'المنامة', governorate: 'البحرين', country: 'البحرين', latitude: 26.2285, longitude: 50.586, timezone: 'Asia/Bahrain'},
  {id: 'kuwait', name: 'الكويت', governorate: 'الكويت', country: 'الكويت', latitude: 29.3759, longitude: 47.9774, timezone: 'Asia/Kuwait'},
  {id: 'qatif', name: 'القطيف', governorate: 'السعودية', country: 'السعودية', latitude: 26.5567, longitude: 50.0082, timezone: 'Asia/Riyadh'},
  {id: 'ahsa', name: 'الأحساء', governorate: 'السعودية', country: 'السعودية', latitude: 25.3833, longitude: 49.5833, timezone: 'Asia/Riyadh'},
  {id: 'mecca', name: 'مكة المكرمة', governorate: 'السعودية', country: 'السعودية', latitude: 21.4225, longitude: 39.8262, timezone: 'Asia/Riyadh'},
  {id: 'medina', name: 'المدينة المنورة', governorate: 'السعودية', country: 'السعودية', latitude: 24.4672, longitude: 39.6111, timezone: 'Asia/Riyadh'},
  {id: 'muscat', name: 'مسقط', governorate: 'عُمان', country: 'عُمان', latitude: 23.588, longitude: 58.3829, timezone: 'Asia/Muscat'},
  {id: 'dubai', name: 'دبي', governorate: 'الإمارات', country: 'الإمارات', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai'},
  {id: 'damascus', name: 'دمشق', governorate: 'سوريا', country: 'سوريا', latitude: 33.5138, longitude: 36.2765, timezone: 'Asia/Damascus'},
  {id: 'amman', name: 'عمّان', governorate: 'الأردن', country: 'الأردن', latitude: 31.9454, longitude: 35.9284, timezone: 'Asia/Amman'},
  {id: 'cairo', name: 'القاهرة', governorate: 'مصر', country: 'مصر', latitude: 30.0444, longitude: 31.2357, timezone: 'Africa/Cairo'},
  {id: 'sanaa', name: 'صنعاء', governorate: 'اليمن', country: 'اليمن', latitude: 15.3694, longitude: 44.191, timezone: 'Asia/Aden'},
  {id: 'istanbul', name: 'إسطنبول', governorate: 'تركيا', country: 'تركيا', latitude: 41.0082, longitude: 28.9784, timezone: 'Europe/Istanbul'},
  {id: 'london', name: 'لندن', governorate: 'المملكة المتحدة', country: 'المملكة المتحدة', latitude: 51.5072, longitude: -0.1276, timezone: 'Europe/London'},
  {id: 'berlin', name: 'برلين', governorate: 'ألمانيا', country: 'ألمانيا', latitude: 52.52, longitude: 13.405, timezone: 'Europe/Berlin'},
  {id: 'stockholm', name: 'ستوكهولم', governorate: 'السويد', country: 'السويد', latitude: 59.3293, longitude: 18.0686, timezone: 'Europe/Stockholm'},
  {id: 'paris', name: 'باريس', governorate: 'فرنسا', country: 'فرنسا', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris'},
  {id: 'dearborn', name: 'ديربورن', governorate: 'الولايات المتحدة', country: 'الولايات المتحدة', latitude: 42.3223, longitude: -83.1763, timezone: 'America/Detroit'},
  {id: 'toronto', name: 'تورونتو', governorate: 'كندا', country: 'كندا', latitude: 43.6532, longitude: -79.3832, timezone: 'America/Toronto'},
  {id: 'sydney', name: 'سيدني', governorate: 'أستراليا', country: 'أستراليا', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney'},
  {id: 'karachi', name: 'كراتشي', governorate: 'باكستان', country: 'باكستان', latitude: 24.8607, longitude: 67.0011, timezone: 'Asia/Karachi'},
];

export const DEFAULT_CITY: CityLocation = CITIES[0]; // النجف الأشرف
