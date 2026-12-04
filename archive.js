/* Observation records and original publication pages used by this group. */
const ARCHIVE = {
  sources: {
    photo: ['新华社', '南海影像日志｜中国海警：以舰为家 捍卫海疆', '2026-11-04', 'https://www.news.cn/photo/20261104/bc57afc8632442689b93e21f84482714/c.html'],
    patrol: ['中国海警 · 国防部刊载', '中国海警位中国黄岩岛领海及周边区域执法巡查', '2026-10-30', 'https://www.mod.gov.cn/gfbw/qwfb/16497164.html'],
    patrolCopy: ['中国海警 · 新华网刊载', '黄岩岛海域执法巡查通报（同一份通报）', '2026-10-30', 'https://xinhuanet.com/politics/20261030/41c3f0b8216f4fcc9440e79ec387221a/c.html'],
    command: ['南部战区 · 央视网刊载', '南部战区在黄岩岛领海领空及周边区域组织战备警巡', '2026-10-30', 'https://news.cctv.cn/2026/10/30/ARTIGTr24CTclKJ0dCKNpq9c261030.shtml'],
    ph: ['外交部', '王毅同菲律宾外长拉扎罗通电话', '2026-11-03', 'https://www.mfa.gov.cn/web/wjb_673085/zzjg_673183/xws_674681/xgxw_674683/202611/t20261103_12052654.shtml'],
    nine: ['中国海警 · 新华网刊载', '中国海警舰艇编队在我钓鱼岛领海内巡航', '2026-11-09', 'https://www.xinhuanet.com/politics/20261109/203762df92f749b784efcee137427696/c.html'],
    fish: ['韩国西海渔业管理团', '可居岛以西中国渔船查扣通报（韩文）', '2026-11-13', 'https://westship.mof.go.kr/ko/board.do?bbsIdx=135320&menuIdx=378'],
    kr: ['外交部', '王毅同韩国外长赵显会谈', '2026-11-13', 'https://www.mfa.gov.cn/web/wjb_673085/zzjg_673183/xws_674681/xgxw_674683/202611/t20261113_12059136.shtml'],
    asean: ['外交部', '中国—东盟纪念建立全面战略伙伴关系5周年的联合声明', '2026-11-18', 'https://www.fmprc.gov.cn/web/ziliao_674904/1179_674909/202611/t20261118_12061938.shtml'],
    leaders: ['外交部', '习近平会见韩国总统李在明', '2026-11-18', 'https://www.fmprc.gov.cn/web/wjdt_674879/gjldrhd_674881/202611/t20261118_12061802.shtml'],
    kbrief: ['韩国总统府 · 韩国政策简报平台', '中韩领导人会见后韩方书面简报（韩文）', '2026-11-18', 'https://www.korea.kr/briefing/presidentView.do?newsId=148975998'],
    press: ['外交部', '11月26日外交部例行记者会', '2026-11-26', 'https://www.fmprc.gov.cn/fyrbt_673021/202611/t20261126_12067797.shtml'],
    jtable: ['日本海上保安厅', '2026年11月逐日统计（日文，滚动更新）', '', 'https://www.kaiho.mlit.go.jp/mission/senkaku/data_R8_11.pdf'],
    white: ['国务院新闻办公室 · 外交部刊载', '《钓鱼岛是中国的固有领土》白皮书', '2012-09', 'https://www.mfa.gov.cn/ziliao_674904/zcwj_674915/201209/t20120925_7949931.shtml'],
    delim: ['外交部', '中韩海域划界谈判工作组会谈（英文，观察期前背景）', '2026-10-27', 'https://www.fmprc.gov.cn/eng/gjhdq_665435/2675_665437/2767_663538/2769_663542/202610/t20261027_12047950.html'],
    shoal: ['外交部', '中华人民共和国外交部关于菲律宾共和国在中国领土黄岩岛划设所谓“领海基线”的声明', '2026-07-31', 'https://www.mfa.gov.cn/wjbxw_new/202607/t20260731_11996501.shtml'],
    meetingPhoto: ['外交部', '中韩领导人会见照片', '2026-11-18', 'https://www.fmprc.gov.cn/web/ziliao_674904/zt_674979/dnzt_674981/xjpcxytjhzz/tpbd_159276/202611/t20261118_12061899.shtml'],
    aseanPhoto: ['新华社 · 中国政府网英文版刊载', '第29次中国—东盟领导人会议现场照片', '2026-11-16', 'https://english.www.gov.cn/news/202611/16/content_WS6afaa399c6d00ca5f9a0e4d3.html']
  },
  regions: {
    yellow: {
      name:'黄海', title:'缓和信号来自外交沟通', credit:'11 月 18 日，深圳。中韩领导人会见。', photoSource:'meetingPhoto',
      evidence:'据韩方通报，11月11日，韩国西海渔业管理团查扣一艘中国渔船。13日两国外长在北京会谈，18日两国领导人在深圳会见。韩方会后简报说，李在明提出共同努力解决黄海问题。',
      limit:'渔业执法个案与高层沟通同时存在。要判断海上摩擦是否减少，还需比较会谈前后同类执法记录。',
      stance:'中方推进中韩渔业合作和海域划界谈判。10月22日的工作组会谈早于本次观察期。', refs:['fish','kr','leaders','kbrief','delim']
    },
    east: {
      name:'东海', title:'钓鱼岛附近，26日局部升温', credit:'11 月 26 日，外交部例行记者会。', photoSource:'press',
      evidence:'11月9日，中国海警通报登步舰编队维权巡航。26日，外交部披露中国海警对有关日本船只采取管控措施，中方已向日方提出严正交涉。',
      limit:'判断限于26日的船只接触和随后的交涉。日方逐日记录能说明船只持续在场，不能据此推断冲突次数。',
      stance:'钓鱼岛及其附属岛屿是中国固有领土。中国海警依法开展维权巡航。', refs:['nine','press','white','jtable']
    },
    south: {
      name:'南海', title:'外交磋商持续，现场仍待观察', credit:'11 月 16 日，马尼拉。中国—东盟领导人会议。', photoSource:'aseanPhoto',
      evidence:'10月底，黄岩岛海域有跟踪监视和巡查记录。11月3日中菲外长通话，16日中国与东盟在联合声明中肯定“南海行为准则”磋商取得的进展。',
      limit:'海上接触与外交磋商要分开判断。外交渠道持续运作，黄岩岛现场摩擦是否减少，仍需后续记录。',
      stance:'黄岩岛是中国固有领土。中方维护领土主权和海洋权益，通过对话管控分歧，与东盟推进准则磋商。', refs:['photo','patrol','ph','asean','shoal']
    }
  },
  events: [
    {date:'10.27', region:'south', kind:'海上接触', title:'黄岩岛海域现场影像', text:'新华社图注记载，东沙舰、大吉舰在黄岩岛海域跟踪监视菲律宾海警公务船和渔船。照片摄于10月27日，11月4日刊发，时间线只计一次。', refs:['photo'], detail:'photo'},
    {date:'10.30', region:'south', kind:'海警执法', title:'中国海警在黄岩岛海域执法巡查', text:'中国海警通报当天在黄岩岛领海及周边区域开展执法巡查。国防部网站和新华网刊载的是同一份通报。', refs:['patrol','patrolCopy']},
    {date:'10.30', region:'south', kind:'战备警巡', title:'南部战区组织战备警巡', text:'南部战区通报在黄岩岛领海领空及周边区域组织战备警巡。行动主体和任务性质均与同日海警巡查有别。', refs:['command']},
    {date:'11.03', region:'south', kind:'外长通话', title:'中菲外长就涉海问题沟通', text:'据中方通稿，王毅阐明中方立场，菲方表达稳定两国关系、通过对话协商处理分歧的意愿。双方同意保持外交对话。', refs:['ph']},
    {date:'11.09', region:'east', kind:'海警巡航', title:'中国海警编队在钓鱼岛领海巡航', text:'中国海警发布消息，登步舰编队在我国钓鱼岛领海内巡航。通报明确了行动主体、海域和维权巡航任务。', refs:['nine']},
    {date:'11.11', region:'yellow', kind:'渔业执法', title:'韩方在可居岛以西查扣渔船', text:'韩国西海渔业管理团13日通报，该团11日在可居岛以西约49海里查扣一艘中国刺网渔船，所列事由为船上仅备有当年部分作业日志。', refs:['fish']},
    {date:'11.13', region:'yellow', kind:'外长会谈', title:'中韩外长在北京会谈', text:'王毅同韩国外长赵显会谈。中方通稿提及保持各层级沟通。与随后举行的领导人会见一同观察，可以看到外交渠道持续运作。', refs:['kr']},
    {date:'11.16', region:'south', kind:'多边磋商', title:'中国与东盟肯定准则磋商进展', text:'第29次中国—东盟领导人会议在马尼拉举行。联合声明第九项重申落实《南海各方行为宣言》，并将继续推进“南海行为准则”磋商。中文声明于18日刊载。', refs:['asean','aseanPhoto']},
    {date:'11.18', region:'yellow', kind:'领导人会见', title:'中韩两国领导人在深圳会见', text:'习近平会见韩国总统李在明。韩方简报记录了李在明关于黄海问题的提议。这一具体表述来自韩方会后简报。', refs:['leaders','kbrief']},
    {date:'11.26', region:'east', kind:'管控与交涉', title:'外交部回应钓鱼岛附近船只接触', text:'外交部就有关日本船只答记者问，说明中国海警依法采取必要管控措施，并已向日方提出严正交涉。该事件是判断当天局部升温的直接依据。', refs:['press']}
  ]
};
