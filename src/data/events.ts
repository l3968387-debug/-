import type {ReligiousEvent} from '../types';

export const RELIGIOUS_EVENTS: ReligiousEvent[] = [
  // محرم
  {id: 'ev-muharram-1', title: 'رأس السنة الهجرية ودخول شهر محرم الحرام', month: 1, day: 1, category: 'season', description: 'مطلع العام الهجري وموسم الأحزان الحسينية.'},
  {id: 'ev-ashura', title: 'يوم عاشوراء — استشهاد الإمام الحسين (عليه السلام)', month: 1, day: 10, category: 'martyrdom', description: 'العاشر من محرم، ذكرى واقعة الطف الخالدة في كربلاء.'},
  {id: 'ev-sajjad-martyrdom', title: 'استشهاد الإمام علي بن الحسين السجاد (عليه السلام)', month: 1, day: 25, category: 'martyrdom', description: 'رابع أئمة أهل البيت (عليهم السلام) وصاحب الصحيفة السجادية.'},
  // صفر
  {id: 'ev-arbaeen', title: 'زيارة الأربعين الحسيني', month: 2, day: 20, category: 'season', description: 'مرور أربعين يوماً على استشهاد الإمام الحسين (عليه السلام) وأهل بيته وأصحابه.'},
  {id: 'ev-prophet-demise', title: 'وفاة النبي الأكرم (صلى الله عليه وآله) واستشهاد الإمام الحسن (عليه السلام)', month: 2, day: 28, category: 'martyrdom', description: 'ذكرى رحيل خاتم الأنبياء وشهادة سبطه المجتبى (عليهم السلام).'},
  {id: 'ev-reza-martyrdom', title: 'استشهاد الإمام علي بن موسى الرضا (عليه السلام)', month: 2, day: 30, category: 'martyrdom', description: 'ثامن أئمة أهل البيت (عليهم السلام) (على رواية آخر صفر).'},
  // ربيع الأول
  {id: 'ev-askari-martyrdom', title: 'استشهاد الإمام الحسن العسكري (عليه السلام)', month: 3, day: 8, category: 'martyrdom', description: 'حادي عشر أئمة أهل البيت (عليهم السلام).'},
  {id: 'ev-mahdi-imamate', title: 'تتويج وبدء إمامة الإمام المهدي (عجل الله فرجه)', month: 3, day: 9, category: 'eid', description: 'عيد فرحة الزهراء وبدء عهد إمامة صاحب العصر والزمان.'},
  {id: 'ev-mawlid', title: 'مولد النبي الأكرم (صلى الله عليه وآله) والإمام الصادق (عليه السلام)', month: 3, day: 17, category: 'birth', description: 'أسبوع الوحدة الإسلامية ومولد الرسول الأعظم وسادس الأئمة.'},
  // جمادى الأولى والآخرة
  {id: 'ev-zaynab-birth', title: 'ولادة السيدة زينب الكبرى (عليها السلام)', month: 5, day: 5, category: 'birth', description: 'مولد عقيلة بني هاشم بطلة كربلاء.'},
  {id: 'ev-fatima-martyrdom', title: 'استشهاد السيدة فاطمة الزهراء (عليها السلام)', month: 6, day: 3, category: 'martyrdom', description: 'الرواية الثانية لاستشهاد سيدة نساء العالمين (الليالي الفاطمية).'},
  {id: 'ev-fatima-birth', title: 'ولادة السيدة فاطمة الزهراء (عليها السلام)', month: 6, day: 20, category: 'birth', description: 'مولد الصديقة الطاهرة الزهراء (عليها السلام).'},
  // رجب
  {id: 'ev-baqir-birth', title: 'ولادة الإمام محمد الباقر (عليه السلام)', month: 7, day: 1, category: 'birth', description: 'مولد باقر علوم الأولين والآخرين.'},
  {id: 'ev-hadi-martyrdom', title: 'استشهاد الإمام علي الهادي (عليه السلام)', month: 7, day: 3, category: 'martyrdom', description: 'عاشر أئمة أهل البيت (عليهم السلام).'},
  {id: 'ev-jawad-birth', title: 'ولادة الإمام محمد الجواد (عليه السلام)', month: 7, day: 10, category: 'birth', description: 'مولد تاسع أئمة أهل البيت (عليهم السلام).'},
  {id: 'ev-ali-birth', title: 'ولادة أمير المؤمنين الإمام علي (عليه السلام)', month: 7, day: 13, category: 'birth', description: 'ولادة وصي رسول الله في جوف الكعبة المشرفة.'},
  {id: 'ev-zaynab-death', title: 'وفاة السيدة زينب الكبرى (عليها السلام)', month: 7, day: 15, category: 'martyrdom', description: 'ذكرى رحيل عقيلة الطالبيين.'},
  {id: 'ev-kadhim-martyrdom', title: 'استشهاد الإمام موسى بن جعفر الكاظم (عليه السلام)', month: 7, day: 25, category: 'martyrdom', description: 'سابع أئمة أهل البيت (عليهم السلام).'},
  {id: 'ev-mabath', title: 'عيد المبعث النبوي الشريف', month: 7, day: 27, category: 'eid', description: 'يوم بعثة النبي محمد (صلى الله عليه وآله) بالرسالة الخاتمة.'},
  // شعبان
  {id: 'ev-husayn-birth', title: 'ولادة الإمام الحسين (عليه السلام)', month: 8, day: 3, category: 'birth', description: 'مولد سيد الشهداء أبي عبد الله الحسين (عليه السلام).'},
  {id: 'ev-abbas-birth', title: 'ولادة أبي الفضل العباس (عليه السلام)', month: 8, day: 4, category: 'birth', description: 'مولد قمر بني هاشم وحامل لواء الحسين.'},
  {id: 'ev-sajjad-birth', title: 'ولادة الإمام علي السجاد (عليه السلام)', month: 8, day: 5, category: 'birth', description: 'مولد زين العابدين وسيد الساجدين.'},
  {id: 'ev-mid-shaban', title: 'مولد الإمام المهدي (عجل الله فرجه) — النصف من شعبان', month: 8, day: 15, category: 'birth', description: 'إحدى أعظم ليالي السنة، مولد منقذ البشرية الإمام الحجة بن الحسن.'},
  // رمضان
  {id: 'ev-ramadan-1', title: 'بداية شهر رمضان المبارك', month: 9, day: 1, category: 'season', description: 'شهر الصيام والقيام والقرآن الكريم.'},
  {id: 'ev-hasan-birth', title: 'ولادة الإمام الحسن المجتبى (عليه السلام)', month: 9, day: 15, category: 'birth', description: 'مولد كريم أهل البيت وسبط النبي الأكبر.'},
  {id: 'ev-qadr-19', title: 'ليلة القدر الأولى وضربة الإمام علي (عليه السلام)', month: 9, day: 19, category: 'martyrdom', description: 'أول ليالي القدر، وجُرح أمير المؤمنين في محراب مسجد الكوفة.'},
  {id: 'ev-ali-martyrdom', title: 'استشهاد أمير المؤمنين الإمام علي (عليه السلام) وليلة القدر', month: 9, day: 21, category: 'martyrdom', description: 'شهادة إمام المتقين وثاني ليالي القدر المباركة.'},
  {id: 'ev-qadr-23', title: 'ليلة القدر الثالثة (الليلة الكبرى)', month: 9, day: 23, category: 'season', description: 'أرجى ليالي القدر ويُستحب فيها إحياء الليل بالدعاء والزيارة.'},
  // شوال
  {id: 'ev-fitr', title: 'عيد الفطر السعيد', month: 10, day: 1, category: 'eid', description: 'فرحة المؤمنين بعد إتمام صيام شهر رمضان المبارك.'},
  {id: 'ev-sadiq-martyrdom', title: 'استشهاد الإمام جعفر الصادق (عليه السلام)', month: 10, day: 25, category: 'martyrdom', description: 'مؤسس مدرسة أهل البيت الفقهية والعلمية.'},
  // ذو القعدة
  {id: 'ev-masuma-birth', title: 'ولادة السيدة فاطمة المعصومة (عليها السلام)', month: 11, day: 1, category: 'birth', description: 'كريمة أهل البيت في قم المقدسة.'},
  {id: 'ev-reza-birth', title: 'ولادة الإمام علي بن موسى الرضا (عليه السلام)', month: 11, day: 11, category: 'birth', description: 'مولد ضامن الجنان ثامن أئمة أهل البيت.'},
  {id: 'ev-jawad-martyrdom', title: 'استشهاد الإمام محمد الجواد (عليه السلام)', month: 11, day: 30, category: 'martyrdom', description: 'آخر ذي القعدة، شهادة باب المراد (عليه السلام).'},
  // ذو الحجة
  {id: 'ev-baqir-martyrdom', title: 'استشهاد الإمام محمد الباقر (عليه السلام)', month: 12, day: 7, category: 'martyrdom', description: 'خامس أئمة أهل البيت (عليهم السلام).'},
  {id: 'ev-arafa', title: 'يوم عرفة', month: 12, day: 9, category: 'season', description: 'يوم الدعاء والإنابة وتُستحب فيه زيارة الإمام الحسين ودعاء عرفة.'},
  {id: 'ev-adha', title: 'عيد الأضحى المبارك', month: 12, day: 10, category: 'eid', description: 'أحد الأعياد الإسلامية الكبرى.'},
  {id: 'ev-hadi-birth', title: 'ولادة الإمام علي الهادي (عليه السلام)', month: 12, day: 15, category: 'birth', description: 'عاشر أئمة أهل البيت (عليهم السلام).'},
  {id: 'ev-ghadir', title: 'عيد الغدير الأغر', month: 12, day: 18, category: 'eid', description: 'عيد الله الأكبر، يوم تنصيب الإمام علي (عليه السلام) في غدير خم.'},
  {id: 'ev-mubahala', title: 'يوم المباهلة والتصدق بالخاتم', month: 12, day: 24, category: 'eid', description: 'انتصار الحق الإلهي في واقعة مباهلة نجران.'},
];
