const {
  DEFAULT_LOGO_RELATIVE_PATH,
  DEFAULT_DRAG_REPLAY_GESTURE,
  DEFAULT_HIDDEN_NOTICE_DRAG_REPLAY_GESTURE,
  SIDEBAR_WIDGET_DEFAULTS_VERSION,
  defaultSidebarWidgets,
  createDefaultConfig,
  normalizeBrowserZoomPercent
} = window.dashboardConfigDefaults;
const {
  normalizeMaintenanceSettings,
  isWithinUnavailableWindow,
  isTimeWithinUnavailableWindow,
  getDelayUntilUnavailableWindowEnds,
  getUnavailableWindowLabel
} = window.dashboardMaintenanceUtils;
const {
  getLocalDateKey,
  getNoticePublishState,
  normalizeFullscreenOptions,
  normalizeNoticeSchedule,
  normalizePublishDate
} = window.dashboardNoticeUtils;
const { sendWebviewMouseDrag } = window.dashboardSmssDragUtils;
const SETTING_HELP_TEXTS = window.dashboardSettingsHelp || {};
const { getKoreanAirQuality } = window.dashboardAirQuality;
const fallbackDailyAdvice = {
  message: '오늘도 좋은 하루 보내세요.',
  author: '',
  authorProfile: ''
};
const SEOUL_METRO_TRAIN_INFO_URL = 'https://smss.seoulmetro.co.kr/traininfo/traininfoUserView.do';
const KOREAN_APP_NAME = '진접선 행선안내 사이니지';
const STARTUP_STATUS_TIMEOUT_MS = 5000;
const SMSS_LOAD_TIMEOUT_MS = 18000;
const LINE4_ACTIVATION_RETRY_LIMIT = 10;
const LINE4_ACTIVATION_RETRY_DELAY_MS = 650;
const LINE4_IN_PAGE_ZOOM_CLICKS = 2;
const LINE4_PAGE_SETTLE_DELAY_MS = 1200;
const LINE4_LAYOUT_STABLE_TIMEOUT_MS = 6000;
const LINE4_ZOOM_CLICK_RETRY_LIMIT = 4;
const LINE4_ZOOM_CLICK_RETRY_DELAY_MS = 500;
const LINE4_ZOOM_CLICK_INTERVAL_MS = 700;
const LINE4_SEQUENCE_RETRY_LIMIT = 3;
const LINE4_SEQUENCE_RETRY_DELAY_MS = 1500;
const LINE4_AUTOMATION_IDLE_TIMEOUT_MS = 30000;
const TRAIN_INFO_AUTO_REFRESH_RETRY_DELAYS_MS = [30, 90, 180].map((seconds) => seconds * 1000);
const SMSS_POST_WATCHDOG_INTERVAL_MS = 5000;
const SMSS_POST_STALE_MS = 20000;
const TIMETABLE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const DAILY_ADVICE_RETRY_MS = 15 * 60 * 1000;
const DRAG_REPLAY_PROFILE_KEYS = ['noticeVisible', 'noticeHidden'];
const DRAG_REPLAY_PROFILE_LABELS = {
  noticeVisible: '공지 영역 표시 중',
  noticeHidden: '공지 영역 숨김'
};

const solarTermDescriptions = {
  '입춘': '🌸 만물이 소생하는 봄의 시작을 알립니다!',
  '우수': '💧 얼었던 대지가 녹고 따스한 봄비가 내립니다.',
  '경칩': '🐸 개구리가 겨울잠에서 깨어나는 생동감 넘치는 날입니다!',
  '춘분': '⚖️ 봄의 한가운데, 낮과 밤의 길이가 똑같아집니다.',
  '청명': '☀️ 하늘이 맑아지고 화사한 봄기운이 가득합니다!',
  '곡우': '🌱 촉촉한 봄비가 내려 한 해 농사를 준비하기 좋습니다.',
  '입하': '🍉 싱그러운 초록빛과 함께 여름이 시작됩니다!',
  '소만': '🌿 만물이 점차 생장하여 푸르름이 가득해집니다.',
  '망종': '🌾 보리를 베고 모내기를 시작하는 바쁜 시기입니다.',
  '하지': '☀️ 일 년 중 태양이 가장 오래 머무는 낮이 긴 날입니다!',
  '소서': '🌡️ 본격적인 더위가 서서히 달아오르기 시작합니다.',
  '대서': '🥵 일 년 중 가장 더운 한여름의 절정입니다! 건강 유의하세요.',
  '입추': '🍂 늦더위 속에서도 가을을 향한 선선한 바람이 불어옵니다.',
  '처서': '🌬️ 아침저녁으로 선선해지며 마법처럼 더위가 한풀 꺾입니다.',
  '백로': '💧 맑은 가을 하늘 아래 하얀 이슬이 맺히기 시작합니다.',
  '추분': '🍁 가을의 한가운데, 다시 낮과 밤의 길이가 같아집니다.',
  '한로': '🧣 찬 이슬이 맺히며 단풍이 짙게 물드는 시기입니다.',
  '상강': '❄️ 밤기운이 차가워져 된서리가 내리기 시작합니다.',
  '입동': '⛄ 겨울의 문턱에 들어서며 김장철이 다가옵니다!',
  '소설': '❄️ 첫눈이 내리며 차가운 겨울바람이 불어옵니다.',
  '대설': '☃️ 포근한 함박눈이 소복소복 쌓이는 날입니다.',
  '동지': '🌙 일 년 중 밤이 가장 긴 날, 따뜻한 팥죽 한 그릇 어떠세요?',
  '소한': '🧣 \'대한\'보다 맵다는 매서운 추위가 찾아옵니다. 따뜻하게 입으세요!',
  '대한': '🧤 일 년을 매듭짓는 가장 추운 날, 겨울의 절정입니다.'
};

let defaultConfig = createDefaultConfig();

const trainStations = {
  '408': { stationName: '별내별가람역', stationId: '0408', stationCode: '408', latitude: 37.667839, longitude: 127.116333 },
  '406': { stationName: '오남역', stationId: '0406', stationCode: '406', latitude: 37.705096, longitude: 127.192925 },
  '405': { stationName: '진접역', stationId: '0405', stationCode: '405', latitude: 37.720618, longitude: 127.203556 }
};
const emptyTrainStation = { stationName: '', stationId: '', stationCode: '', latitude: null, longitude: null };

const state = {
  appVersion: '',
  savedConfig: null,
  draftConfig: null,
  isDirty: false,
  isFullscreen: false,
  isPaused: false,
  currentIndex: 0,
  slideTimer: null,
  videoAdvanceAllowedAt: 0,
  noticePublishTimer: null,
  activeSlideKey: '',
  runtimeUnplayableSlides: new Set(),
  dragIndex: null,
  sidebarWidgetDragIndex: null,
  tempToolbarTimer: null,
  weatherTimer: null,
  uiIdleTimer: null,
  browserTitleHintTimer: null,
  clockTimer: null,
  timetableCache: null,
  timetableTimer: null,
  timetableDataRefreshTimer: null,
  timetableDataRefreshInFlight: false,
  timetableDataRefreshPromise: null,
  timetableDataRefreshStationCode: '',
  timetableSyncGeneration: 0,
  timetableRefreshFailed: false,
  timetableRuntimeErrors: [],
  solarTermYears: {},
  solarTermTimer: null,
  solarTermLoading: false,
  multiInfoTimer: null,
  multiInfoActiveIndex: 0,
  multiInfoRenderKey: '',
  multiInfoTimerKey: '',
  dailyAdviceData: null,
  adviceTimer: null,
  adviceLoading: false,
  adviceRetryNotBeforeAt: 0,
  weatherRequestInFlight: false,
  weatherRequestGeneration: 0,
  weatherAbortController: null,
  weatherSyncStationCode: '',
  weatherDataStationCode: '',
  weatherLastUpdatedAt: null,
  weatherLastErrorAt: null,
  weatherLoadFailed: false,
  smssLastPostAt: null,
  smssPostStatus: null,
  smssPostWatchdogTimer: null,
  smssPostWatchdogStartedAt: null,
  smssPostStaleNotified: false,
  dragReplayInProgress: false,
  statusOverrideTimer: null,
  appToastTimer: null,
  autoLine4Timer: null,
  autoLine4Attempts: 0,
  autoLine4Triggered: false,
  autoLine4TargetUrl: '',
  pendingLine4ZoomInClicks: 0,
  line4SequenceInProgress: false,
  line4SequenceRunId: 0,
  line4RefreshInProgress: false,
  line4RefreshPromise: null,
  browserRequestedUrl: '',
  dragRecordInProgress: false,
  dragRecordRequestId: 0,
  dragRecordProfile: null,
  trainInfoAutoRefreshTimer: null,
  trainInfoAutoRefreshLastRunAt: null,
  trainInfoAutoRefreshRetryAttempts: 0,
  stationSaveTrainInfoCorrectionTimer: null,
  smssLayoutFullscreenState: null,
  noticePanelHidden: false,
  maintenanceResumeTimer: null,
  maintenanceStatusTimer: null,
  runtimeHeartbeatTimer: null,
  updateStatus: null,
  stationRequirementActive: false,
  sidebarFitRaf: null,
  sidebarFitMutationObserver: null,
  sidebarFitResizeObserver: null
};

const els = {
  toolbar: document.getElementById('toolbar'),
  toolbarTitle: document.getElementById('toolbarTitle'),
  toolbarUnsavedStatus: document.getElementById('toolbarUnsavedStatus'),
  appToast: document.getElementById('appToast'),
  topHoverZone: document.getElementById('topHoverZone'),
  fullscreenSidebar: document.getElementById('fullscreenSidebar'),
  sidebarWidgetStack: document.getElementById('sidebarWidgetStack'),
  sidebarLogoImage: document.getElementById('sidebarLogoImage'),
  sidebarStationName: document.getElementById('sidebarStationName'),
  sidebarDate: document.getElementById('sidebarDate'),
  sidebarClock: document.getElementById('sidebarClock'),
  weatherIcon: document.getElementById('weatherIcon'),
  weatherTemp: document.getElementById('weatherTemp'),
  weatherAirQuality: document.getElementById('weatherAirQuality'),
  weatherHigh: document.getElementById('weatherHigh'),
  weatherLow: document.getElementById('weatherLow'),
  weatherFeelsLike: document.getElementById('weatherFeelsLike'),
  weatherSunTime: document.getElementById('weatherSunTime'),
  weatherPrecip: document.getElementById('weatherPrecip'),
  nextTrainWidget: document.getElementById('nextTrainWidget'),
  nextTrainPrimary: document.getElementById('nextTrainPrimary'),
  nextTrainSecondary: document.getElementById('nextTrainSecondary'),
  nextTrainTable: document.getElementById('nextTrainTable'),
  solarTermWidget: document.getElementById('solarTermWidget'),
  solarTermTitle: document.getElementById('solarTermTitle'),
  solarTermPrimary: document.getElementById('solarTermPrimary'),
  solarTermDate: document.getElementById('solarTermDate'),
  solarTermDescription: document.getElementById('solarTermDescription'),
  multiInfoWidget: document.getElementById('multiInfoWidget'),
  multiInfoContent: document.getElementById('multiInfoContent'),
  dailyAdviceWidget: document.getElementById('dailyAdviceWidget'),
  dailyAdviceMessage: document.getElementById('dailyAdviceMessage'),
  dailyAdviceAuthor: document.getElementById('dailyAdviceAuthor'),
  dailyAdviceAuthorName: document.getElementById('dailyAdviceAuthorName'),
  dailyAdviceAuthorProfile: document.getElementById('dailyAdviceAuthorProfile'),
  weatherUpdateStatus: document.getElementById('weatherUpdateStatus'),
  zoomStatus: document.getElementById('zoomStatus'),
  sidebarResizer: document.getElementById('sidebarResizer'),
  splitRoot: document.getElementById('splitRoot'),
  divider: document.getElementById('divider'),

  browserView: document.getElementById('browserView'),
  browserTitleWidget: document.getElementById('browserTitleWidget'),

  mediaStage: document.getElementById('mediaStage'),
  panelMedia: document.getElementById('panelMedia'),
  emptyState: document.getElementById('emptyState'),
  emptyStateTitle: document.getElementById('emptyStateTitle'),
  emptyStateDetail: document.getElementById('emptyStateDetail'),
  slideImage: document.getElementById('slideImage'),
  slideVideo: document.getElementById('slideVideo'),
  slideCaption: document.getElementById('slideCaption'),

  btnWindowMinimize: document.getElementById('btnWindowMinimize'),
  btnWindowMaximize: document.getElementById('btnWindowMaximize'),
  btnWindowClose: document.getElementById('btnWindowClose'),
  btnFullscreen: document.getElementById('btnFullscreen'),
  btnSidebarSettings: document.getElementById('btnSidebarSettings'),
  btnTrainInfoSettings: document.getElementById('btnTrainInfoSettings'),
  btnFileManager: document.getElementById('btnFileManager'),
  btnScreenSettings: document.getElementById('btnScreenSettings'),

  filePanel: document.getElementById('filePanel'),
  btnAddFiles: document.getElementById('btnAddFiles'),
  btnCheckMissing: document.getElementById('btnCheckMissing'),
  btnResetNoticeSettings: document.getElementById('btnResetNoticeSettings'),
  btnSaveNoticeSettings: document.getElementById('btnSaveNoticeSettings'),
  btnCloseFilePanel: document.getElementById('btnCloseFilePanel'),
  playlistTBody: document.querySelector('#playlistTable tbody'),
  playlistSummary: document.getElementById('playlistSummary'),

  sidebarPanel: document.getElementById('sidebarPanel'),
  trainStationField: document.getElementById('trainStationField'),
  selectTrainStation: document.getElementById('selectTrainStation'),
  stationRequiredMessage: document.getElementById('stationRequiredMessage'),
  selectTrainDirection: document.getElementById('selectTrainDirection'),
  selectTimetableDisplayFormat: document.getElementById('selectTimetableDisplayFormat'),
  btnRefreshTimetable: document.getElementById('btnRefreshTimetable'),
  timetableLastUpdated: document.getElementById('timetableLastUpdated'),
  timetableErrorLog: document.getElementById('timetableErrorLog'),
  btnSaveSidebarSettings: document.getElementById('btnSaveSidebarSettings'),
  btnResetSidebarDefaults: document.getElementById('btnResetSidebarDefaults'),
  btnCloseSidebarPanel: document.getElementById('btnCloseSidebarPanel'),
  inputLogoPath: null,
  btnPickLogoFile: null,
  checkMultiSolarTerm: null,
  checkMultiDailyAdvice: null,
  selectMultiTransition: null,
  inputMultiInterval: null,
  sidebarWidgetOrderList: null,
  sidebarWidgetCheckboxes: new Map(),

  settingsPanel: document.getElementById('settingsPanel'),
  appVersionText: document.getElementById('appVersionText'),
  checkAdminOptions: document.getElementById('checkAdminOptions'),
  btnResetGeneralSettings: document.getElementById('btnResetGeneralSettings'),
  btnResetAllDefaults: document.getElementById('btnResetAllDefaults'),
  btnOpenStartupFolder: document.getElementById('btnOpenStartupFolder'),
  btnOpenStartupSettings: document.getElementById('btnOpenStartupSettings'),
  checkAutoUpdateEnabled: document.getElementById('checkAutoUpdateEnabled'),
  inputUpdateTime: document.getElementById('inputUpdateTime'),
  inputUnavailableStartTime: document.getElementById('inputUnavailableStartTime'),
  inputUnavailableEndTime: document.getElementById('inputUnavailableEndTime'),
  maintenanceStatus: document.getElementById('maintenanceStatus'),
  updateStatusText: document.getElementById('updateStatusText'),
  btnCheckForUpdates: document.getElementById('btnCheckForUpdates'),
  btnInstallUpdate: document.getElementById('btnInstallUpdate'),

  trainInfoPanel: document.getElementById('trainInfoPanel'),
  btnSaveTrainInfoSettings: document.getElementById('btnSaveTrainInfoSettings'),
  btnResetTrainInfoSettings: document.getElementById('btnResetTrainInfoSettings'),
  btnCloseTrainInfoPanel: document.getElementById('btnCloseTrainInfoPanel'),
  inputUrl: document.getElementById('inputUrl'),
  inputZoomPercent: document.getElementById('inputZoomPercent'),
  checkBlockPopups: document.getElementById('checkBlockPopups'),
  popupModeDetail: document.getElementById('popupModeDetail'),
  selectPopupMode: document.getElementById('selectPopupMode'),
  checkDragReplayEnabled: document.getElementById('checkDragReplayEnabled'),
  checkTrainAutoRefreshEnabled: document.getElementById('checkTrainAutoRefreshEnabled'),
  inputTrainAutoRefreshHours: document.getElementById('inputTrainAutoRefreshHours'),
  trainAutoRefreshStatus: document.getElementById('trainAutoRefreshStatus'),
  selectSplitRatio: document.getElementById('selectSplitRatio'),
  checkHideNoticeWhenEmpty: document.getElementById('checkHideNoticeWhenEmpty'),
  dragReplayProfiles: {
    noticeVisible: {
      panel: document.getElementById('dragReplayProfileVisible'),
      defaultHelp: document.getElementById('dragVisibleDefaultHelp'),
      btnStartDragRecord: document.getElementById('btnStartDragVisibleRecord'),
      btnClearDragRecord: document.getElementById('btnClearDragVisibleRecord'),
      btnSaveDragReplayDefault: document.getElementById('btnSaveDragVisibleDefault'),
      inputDragStartXPercent: document.getElementById('inputDragVisibleStartXPercent'),
      inputDragStartYPercent: document.getElementById('inputDragVisibleStartYPercent'),
      inputDragEndXPercent: document.getElementById('inputDragVisibleEndXPercent'),
      inputDragEndYPercent: document.getElementById('inputDragVisibleEndYPercent'),
      inputDragDurationMs: document.getElementById('inputDragVisibleDurationMs'),
      dragReplayStatus: document.getElementById('dragVisibleReplayStatus')
    },
    noticeHidden: {
      panel: document.getElementById('dragReplayProfileHidden'),
      defaultHelp: document.getElementById('dragHiddenDefaultHelp'),
      btnStartDragRecord: document.getElementById('btnStartDragHiddenRecord'),
      btnClearDragRecord: document.getElementById('btnClearDragHiddenRecord'),
      btnSaveDragReplayDefault: document.getElementById('btnSaveDragHiddenDefault'),
      inputDragStartXPercent: document.getElementById('inputDragHiddenStartXPercent'),
      inputDragStartYPercent: document.getElementById('inputDragHiddenStartYPercent'),
      inputDragEndXPercent: document.getElementById('inputDragHiddenEndXPercent'),
      inputDragEndYPercent: document.getElementById('inputDragHiddenEndYPercent'),
      inputDragDurationMs: document.getElementById('inputDragHiddenDurationMs'),
      dragReplayStatus: document.getElementById('dragHiddenReplayStatus')
    }
  },
  selectTransition: document.getElementById('selectTransition'),
  checkAlwaysOnTop: document.getElementById('checkAlwaysOnTop'),
  checkPreventMin: document.getElementById('checkPreventMin'),
  checkAutoStart: document.getElementById('checkAutoStart'),
  checkStartFullscreen: document.getElementById('checkStartFullscreen'),
  startupStatus: document.getElementById('startupStatus'),
  inputSidebarWidth: document.getElementById('inputSidebarWidth'),
  btnSaveSettings: document.getElementById('btnSaveSettings'),
  btnCancelSettings: document.getElementById('btnCancelSettings'),
  btnCloseSettings: document.getElementById('btnCloseSettings')
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function normalizeUiSettings(rawSettings) {
  const defaults = defaultConfig.ui || { adminOptionsEnabled: false };
  const source = rawSettings && typeof rawSettings === 'object' ? rawSettings : {};
  return {
    ...defaults,
    ...source,
    adminOptionsEnabled: Object.prototype.hasOwnProperty.call(source, 'adminOptionsEnabled')
      ? !!source.adminOptionsEnabled
      : !!defaults.adminOptionsEnabled
  };
}

function normalizeSplitRatio(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  const match = text.match(/^(\d+):(\d+)$/);
  if (!match) {
    return defaultConfig.layout.splitRatio;
  }
  const left = Number.parseInt(match[1], 10);
  const right = Number.parseInt(match[2], 10);
  if (!Number.isFinite(left) || !Number.isFinite(right) || left <= 0 || right <= 0) {
    return defaultConfig.layout.splitRatio;
  }
  return `${left}:${right}`;
}

function getBrowserWidthRatioFromSplitRatio(splitRatio) {
  const [leftText, rightText] = normalizeSplitRatio(splitRatio).split(':');
  const left = Number.parseInt(leftText, 10);
  const right = Number.parseInt(rightText, 10);
  const total = left + right;
  return total > 0 ? left / total : 0.7;
}

function normalizeLayoutSettings(rawLayout) {
  const defaults = defaultConfig.layout || { splitRatio: '7:3', hideNoticeWhenEmpty: true };
  const source = rawLayout && typeof rawLayout === 'object' ? rawLayout : {};
  return {
    ...defaults,
    ...source,
    splitRatio: normalizeSplitRatio(source.splitRatio || defaults.splitRatio),
    borderEnabled: false,
    hideNoticeWhenEmpty: Object.prototype.hasOwnProperty.call(source, 'hideNoticeWhenEmpty')
      ? !!source.hideNoticeWhenEmpty
      : !!defaults.hideNoticeWhenEmpty
  };
}

function normalizeForSave(config) {
  const clone = deepClone(config);
  delete clone.header;
  const playerConfig = clone.player || {};
  clone.layout = normalizeLayoutSettings(clone.layout);
  clone.browser = {
    url: normalizeUrl(clone.browser?.url),
    popupMode: ['block', 'allow', 'current'].includes(clone.browser?.popupMode) ? clone.browser.popupMode : defaultConfig.browser.popupMode,
    zoomPercent: normalizeZoomPercent(clone.browser?.zoomPercent),
    dragReplay: normalizeDragReplaySettings(clone.browser?.dragReplay, clone.layout.splitRatio),
    autoRefresh: normalizeTrainInfoAutoRefreshSettings(clone.browser?.autoRefresh)
  };
  clone.window = normalizeWindowSettings(clone.window);
  clone.ui = normalizeUiSettings(clone.ui);
  clone.maintenance = normalizeMaintenanceSettings(clone.maintenance);
  clone.sidebar = {
    width: clampSidebarWidth(clone.sidebar?.width),
    logoPath: normalizeLogoPath(clone.sidebar?.logoPath),
    widgetDefaultsVersion: SIDEBAR_WIDGET_DEFAULTS_VERSION,
    widgets: normalizeSidebarWidgets(clone.sidebar?.widgets),
    multiWidget: normalizeMultiWidgetSettings(clone.sidebar?.multiWidget),
    timetable: normalizeTimetableSettings(clone.sidebar?.timetable)
  };
  clone.player = {
    transition: normalizeTransition(playerConfig.transition),
    playlist: (Array.isArray(playerConfig.playlist) ? playerConfig.playlist : []).map((item) => {
      const schedule = normalizeNoticeSchedule(item);
      return {
        path: item.path,
        type: item.type,
        duration: Number(item.duration) > 0 ? Number(item.duration) : 5,
        ...normalizeFullscreenOptions(item),
        ...schedule
      };
    })
  };
  return clone;
}

function configsEqual(a, b) {
  return JSON.stringify(normalizeForSave(a)) === JSON.stringify(normalizeForSave(b));
}

function getFilename(filePath) {
  if (!filePath) {
    return '';
  }
  const normalized = filePath.replace(/\\/g, '/');
  const parts = normalized.split('/');
  return parts[parts.length - 1] || filePath;
}

function pathToFileUrl(filePath) {
  const normalized = filePath.replace(/\\/g, '/');
  return encodeURI(`file:///${normalized}`);
}

function createPlaylistItemFromPickedMedia(picked) {
  const filePath = typeof picked === 'string' ? picked : picked?.path;
  if (!filePath) {
    return null;
  }

  const ext = filePath.split('.').pop().toLowerCase();
  const type = picked?.type === 'video' || ['mp4', 'webm'].includes(ext) ? 'video' : 'image';
  const addedDate = getLocalDateKey();
  return {
    path: filePath,
    type,
    duration: type === 'video' ? 30 : 5,
    addedDate,
    publishStartDate: addedDate,
    publishEndDate: '',
    missing: picked?.exists === false
  };
}

function getRuntimeBaseFromDefaultLogo() {
  const logoPath = String(defaultConfig.sidebar?.logoPath || '').replace(/\\/g, '/');
  const defaultRelativePath = DEFAULT_LOGO_RELATIVE_PATH.replace(/\\/g, '/');
  if (!logoPath.toLowerCase().endsWith(defaultRelativePath.toLowerCase())) {
    return '';
  }
  return logoPath.slice(0, -defaultRelativePath.length).replace(/[\\/]$/, '');
}

function resolveRuntimeRelativeLogoPath(value) {
  const basePath = getRuntimeBaseFromDefaultLogo();
  if (!basePath) {
    return value;
  }
  const relativePath = String(value || '').replace(/^[\\/]+/, '').replace(/\\/g, '/');
  return `${basePath}/${relativePath}`;
}

function normalizeLogoPath(value) {
  if (typeof value !== 'string') {
    return defaultConfig.sidebar.logoPath;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return defaultConfig.sidebar.logoPath;
  }

  if (/^[\\/](?![\\/])/.test(trimmed)) {
    return resolveRuntimeRelativeLogoPath(trimmed);
  }

  return trimmed;
}

function normalizeTransition(value) {
  return ['none', 'fade', 'slide'].includes(value) ? value : defaultConfig.player.transition;
}

function logoPathToSrc(value) {
  const logoPath = normalizeLogoPath(value);
  if (/^(https?:|data:|blob:|file:)/i.test(logoPath)) {
    return logoPath;
  }

  if (/^[a-zA-Z]:[\\/]/.test(logoPath) || logoPath.startsWith('\\\\')) {
    return pathToFileUrl(logoPath);
  }

  const normalized = logoPath.replace(/\\/g, '/').replace(/^\.\/+/, '');
  if (normalized.startsWith('../') || normalized.startsWith('/')) {
    return normalized;
  }

  if (normalized.startsWith('renderer/')) {
    return normalized.slice('renderer/'.length);
  }

  return `../${normalized}`;
}

function parseRatio(splitRatio) {
  const [l, r] = normalizeSplitRatio(splitRatio).split(':').map((x) => Number(x));
  if (!l || !r) {
    return [7, 3];
  }
  return [l, r];
}

function normalizeTrainStation(input) {
  const rawCode = input?.stationCode || input?.stationId || '';
  const code = String(rawCode).replace(/^0+/, '');
  return trainStations[code] || emptyTrainStation;
}

function normalizeTimetableSettings(input) {
  const station = normalizeTrainStation(input);
  return {
    stationName: station.stationName,
    stationId: station.stationId,
    stationCode: station.stationCode,
    direction: input?.direction === '상행' ? '상행' : '하행',
    displayFormat: input?.displayFormat === 'time' ? 'time' : 'table'
  };
}

function normalizeMultiWidgetSettings(input) {
  const defaults = defaultConfig.sidebar.multiWidget || {
    enabledItems: ['solarTerm', 'dailyAdvice'],
    transition: 'slide',
    intervalSeconds: 10
  };
  const allowedItems = new Set(['solarTerm', 'dailyAdvice']);
  const sourceItems = Array.isArray(input?.enabledItems) ? input.enabledItems : defaults.enabledItems;
  const enabledItems = sourceItems.filter((item) => allowedItems.has(item));
  const numericInterval = Number.parseInt(input?.intervalSeconds, 10);

  return {
    enabledItems,
    transition: ['none', 'fade', 'slide'].includes(input?.transition) ? input.transition : defaults.transition,
    intervalSeconds: Number.isFinite(numericInterval)
      ? Math.min(60, Math.max(5, numericInterval))
      : defaults.intervalSeconds
  };
}

function normalizeSidebarWidgets(input) {
  const defaultsById = new Map(defaultSidebarWidgets.map((widget) => [widget.id, widget]));
  const defaultIndexById = new Map(defaultSidebarWidgets.map((widget, index) => [widget.id, index]));
  const result = [];
  const seen = new Set();
  const source = Array.isArray(input) ? input : [];

  const insertByDefaultOrder = (widget) => {
    const targetIndex = defaultIndexById.get(widget.id) ?? defaultSidebarWidgets.length;
    const insertAt = result.findIndex((existing) => (defaultIndexById.get(existing.id) ?? defaultSidebarWidgets.length) > targetIndex);
    if (insertAt === -1) {
      result.push(widget);
    } else {
      result.splice(insertAt, 0, widget);
    }
  };

  source.forEach((item) => {
    const defaults = defaultsById.get(item?.id);
    if (!defaults || seen.has(defaults.id)) {
      return;
    }
    seen.add(defaults.id);
    result.push({
      ...defaults,
      visible: item.visible !== false
    });
  });

  defaultSidebarWidgets.forEach((defaults) => {
    if (!seen.has(defaults.id)) {
      insertByDefaultOrder({ ...defaults });
    }
  });

  return result;
}

function isSidebarWidgetVisible(widgetId) {
  const widgets = normalizeSidebarWidgets(state.draftConfig?.sidebar?.widgets);
  return widgets.find((widget) => widget.id === widgetId)?.visible !== false;
}

function isSidebarWidgetRuntimeHidden(widgetId) {
  if (widgetId === 'weather') return state.weatherLoadFailed;
  if (widgetId === 'trainSchedule') return state.timetableRefreshFailed;
  if (widgetId === 'solarTerm') return !getSolarTermDisplayInfo();
  if (widgetId === 'dailyAdvice') return !state.dailyAdviceData;
  return false;
}

function isSidebarWidgetShown(widgetId) {
  return isSidebarWidgetVisible(widgetId) && !isSidebarWidgetRuntimeHidden(widgetId);
}

function normalizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return 'about:blank';
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return 'about:blank';
  }

  if (trimmed === 'about:blank') {
    return trimmed;
  }

  try {
    return new URL(trimmed).toString();
  } catch (_) {
    if (!/^https?:\/\//i.test(trimmed)) {
      try {
        return new URL(`https://${trimmed}`).toString();
      } catch (__ ) {
        return 'about:blank';
      }
    }
    return 'about:blank';
  }
}

function isSeoulMetroTrainInfoUrl(rawUrl) {
  try {
    const url = new URL(normalizeUrl(rawUrl));
    const trainInfoUrl = new URL(SEOUL_METRO_TRAIN_INFO_URL);
    return (
      url.protocol === trainInfoUrl.protocol &&
      url.hostname === trainInfoUrl.hostname &&
      url.pathname.replace(/\/$/, '') === trainInfoUrl.pathname.replace(/\/$/, '')
    );
  } catch (_) {
    return false;
  }
}

function isSmssHostUrl(rawUrl) {
  try {
    return new URL(normalizeUrl(rawUrl)).hostname === 'smss.seoulmetro.co.kr';
  } catch (_) {
    return false;
  }
}

function getBrowserViewCurrentUrl() {
  if (!els.browserView) {
    return '';
  }

  try {
    if (typeof els.browserView.getURL === 'function') {
      const url = els.browserView.getURL();
      if (url) {
        return url;
      }
    }
  } catch (_) {
    // Webview URL may be unavailable before initialization.
  }

  return els.browserView.getAttribute('src') || '';
}

function shouldLogSmssLayoutState(extraUrl = '') {
  return [
    extraUrl,
    state.draftConfig?.browser?.url,
    state.browserRequestedUrl,
    getBrowserViewCurrentUrl(),
    els.inputUrl?.value
  ].some(isSmssHostUrl);
}

function getElementLayoutSnapshot(element) {
  if (!element) {
    return null;
  }

  const style = window.getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  return {
    display: style.display,
    visibility: style.visibility,
    opacity: style.opacity,
    transform: style.transform,
    className: element.className || '',
    rect: {
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height)
    }
  };
}

function getBrowserTitleCenterDelta() {
  const panel = document.getElementById('panelBrowser');
  const cluster = document.querySelector('.browser-title-cluster');
  if (!panel || !cluster) {
    return null;
  }
  const panelRect = panel.getBoundingClientRect();
  const clusterRect = cluster.getBoundingClientRect();
  if (!panelRect.width || !clusterRect.width) {
    return null;
  }
  const panelCenter = panelRect.left + (panelRect.width / 2);
  const clusterCenter = clusterRect.left + (clusterRect.width / 2);
  return Math.round((clusterCenter - panelCenter) * 10) / 10;
}

function logSmssLayoutState(event, extra = {}) {
  if (!shouldLogSmssLayoutState(extra.url)) {
    return;
  }

  console.log(`[SMSS VIEW] ${JSON.stringify({
    event,
    time: new Date().toISOString(),
    requestedUrl: state.browserRequestedUrl,
    configuredUrl: state.draftConfig?.browser?.url || '',
    webviewUrl: getBrowserViewCurrentUrl(),
    isFullscreen: state.isFullscreen,
    body: getElementLayoutSnapshot(document.body),
    splitRoot: getElementLayoutSnapshot(els.splitRoot),
    panelBrowser: getElementLayoutSnapshot(document.getElementById('panelBrowser')),
    browserTitleCluster: getElementLayoutSnapshot(document.querySelector('.browser-title-cluster')),
    browserTitleCenterDelta: getBrowserTitleCenterDelta(),
    browserView: getElementLayoutSnapshot(els.browserView),
    ...extra
  })}`);
}

function clearAutoLine4Timer() {
  if (state.autoLine4Timer) {
    clearTimeout(state.autoLine4Timer);
    state.autoLine4Timer = null;
  }
}

function resetAutoLine4Activation(url) {
  clearAutoLine4Timer();
  state.autoLine4Attempts = 0;
  state.autoLine4Triggered = false;
  state.autoLine4TargetUrl = isSeoulMetroTrainInfoUrl(url) ? normalizeUrl(url) : '';
  state.pendingLine4ZoomInClicks = state.autoLine4TargetUrl ? LINE4_IN_PAGE_ZOOM_CLICKS : 0;
}

function isSmssPostWatchTargetActive() {
  return [
    getBrowserViewCurrentUrl(),
    state.browserRequestedUrl,
    state.draftConfig?.browser?.url
  ].some(isSeoulMetroTrainInfoUrl);
}

function markSmssPostWatchdogBaseline() {
  state.smssPostWatchdogStartedAt = Date.now();
}

function getSmssPostReferenceTime() {
  const lastPostMs = Date.parse(state.smssLastPostAt || '');
  if (Number.isFinite(lastPostMs)) {
    return lastPostMs;
  }
  return state.smssPostWatchdogStartedAt || null;
}

function updateSmssPostStatus(status = {}) {
  const lastSuccessAt = status.lastSuccessAt || status.time || status.at;
  if (!lastSuccessAt || Number.isNaN(Date.parse(lastSuccessAt))) {
    return;
  }

  state.smssLastPostAt = lastSuccessAt;
  state.smssPostStatus = {
    ...status,
    lastSuccessAt
  };
  state.smssPostStaleNotified = false;
  markSmssPostWatchdogBaseline();
  updateStatusToast();
}

function checkSmssPostWatchdog() {
  if (!isSmssPostWatchTargetActive() || state.line4SequenceInProgress) {
    return;
  }

  if (isBrowserViewLoading()) {
    return;
  }

  const referenceTime = getSmssPostReferenceTime();
  if (!referenceTime || Date.now() - referenceTime < SMSS_POST_STALE_MS) {
    return;
  }
  if (!state.smssPostStaleNotified) {
    state.smssPostStaleNotified = true;
    logSmssLayoutState('smss-post-stale-screen-preserved', {
      lastPostAt: state.smssLastPostAt,
      policy: 'keep-current-web-screen-visible'
    });
  }
}

function scheduleSmssPostWatchdog() {
  if (state.smssPostWatchdogTimer) {
    clearInterval(state.smssPostWatchdogTimer);
  }
  markSmssPostWatchdogBaseline();
  state.smssPostWatchdogTimer = setInterval(checkSmssPostWatchdog, SMSS_POST_WATCHDOG_INTERVAL_MS);
}

function getBrowserPopupMode() {
  const mode = state.draftConfig?.browser?.popupMode || defaultConfig.browser.popupMode;
  return ['block', 'allow', 'current'].includes(mode) ? mode : 'block';
}

function syncWebviewPopupPermission() {
  if (!els.browserView) {
    return;
  }

  if (getBrowserPopupMode() === 'block') {
    els.browserView.removeAttribute('allowpopups');
  } else {
    els.browserView.setAttribute('allowpopups', '');
  }
}

function loadBrowserUrlInWebview(rawUrl) {
  const url = normalizeUrl(rawUrl);
  if (!els.browserView) {
    return url;
  }

  logSmssLayoutState('load-url-request', { url });
  if (isSeoulMetroTrainInfoUrl(url)) {
    markSmssPostWatchdogBaseline();
  }

  const currentUrl = normalizeUrl(
    (typeof els.browserView.getURL === 'function' && els.browserView.getURL())
    || els.browserView.getAttribute('src')
    || 'about:blank'
  );
  if (state.browserRequestedUrl === url || currentUrl === url) {
    state.browserRequestedUrl = url;
    return url;
  }

  state.browserRequestedUrl = url;
  if (typeof els.browserView.loadURL === 'function') {
    try {
      const loadPromise = els.browserView.loadURL(url);
      if (loadPromise && typeof loadPromise.catch === 'function') {
        loadPromise.catch((err) => {
          if (err?.code !== 'ERR_ABORTED') {
            console.warn('Webview load failed:', err);
          }
        });
      }
      return url;
    } catch (_) {
      // Some Electron versions expose loadURL only after webview initialization.
    }
  }
  if (els.browserView.getAttribute('src') !== url) {
    els.browserView.setAttribute('src', url);
  }
  return url;
}

function suppressInPagePopups() {
  if (!els.browserView || getBrowserPopupMode() !== 'block' || typeof els.browserView.executeJavaScript !== 'function') {
    return;
  }

  const script = `
    (() => {
      const host = location.hostname || '';
      if (!/(^|\\.)seoulmetro\\.co\\.kr$/i.test(host)) return;

      const selectors = [
        '[id*="popup" i]',
        '[class*="popup" i]',
        '[id*="pop" i]',
        '[class*="pop" i]',
        '[id*="modal" i]',
        '[class*="modal" i]',
        '[id*="layer" i]',
        '[class*="layer" i]',
        '[id*="notice" i]',
        '[class*="notice" i]'
      ];

      const shouldHide = (el) => {
        if (!el || el === document.body || el === document.documentElement) return false;
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        const name = String(el.id || '') + ' ' + String(el.className || '');
        const looksLikePopup = /(pop|popup|modal|layer|notice)/i.test(name);
        const zIndex = Number.parseInt(style.zIndex, 10) || 0;
        const overlaysPage = style.position === 'fixed' || style.position === 'absolute' || zIndex >= 10;
        return looksLikePopup && overlaysPage && rect.width >= 80 && rect.height >= 40;
      };

      const hidePopups = () => {
        document.querySelectorAll(selectors.join(',')).forEach((el) => {
          if (shouldHide(el)) {
            el.style.setProperty('display', 'none', 'important');
            el.style.setProperty('visibility', 'hidden', 'important');
          }
        });
        document.body?.classList.remove('modal-open');
        document.documentElement?.classList.remove('modal-open');
      };

      if (!window.__dashboardPopupSuppressorInstalled) {
        window.__dashboardPopupSuppressorInstalled = true;
        window.__dashboardHidePopups = hidePopups;
        new MutationObserver(() => window.__dashboardHidePopups?.()).observe(document.documentElement, {
          childList: true,
          subtree: true,
          attributes: true
        });
      }

      window.__dashboardHidePopups?.();
    })();
  `;

  els.browserView.executeJavaScript(script, false).catch(() => {});
}

function clearSmssFocusArtifacts() {
  if (!els.browserView || typeof els.browserView.executeJavaScript !== 'function') {
    return Promise.resolve(null);
  }

  const script = `
    (() => {
      const host = location.hostname || '';
      if (!/(^|\\.)seoulmetro\\.co\\.kr$/i.test(host)) return false;

      const styleId = 'dashboard-smss-focus-artifact-style';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = [
          'html, body, body * {',
          '  -webkit-user-select: none !important;',
          '  user-select: none !important;',
          '}',
          'img {',
          '  -webkit-user-drag: none !important;',
          '}',
          '.tip[tabindex], .tip[tabindex]:focus, .tip[tabindex]:focus-visible,',
          '[class^="T04"][tabindex], [class^="T04"][tabindex]:focus, [class^="T04"][tabindex]:focus-visible,',
          '[class*=" T04"][tabindex], [class*=" T04"][tabindex]:focus, [class*=" T04"][tabindex]:focus-visible {',
          '  outline: 0 !important;',
          '  box-shadow: none !important;',
          '}'
        ].join('\\n');
        (document.head || document.documentElement).appendChild(style);
      }

      const clearSelection = () => {
        const selection = typeof window.getSelection === 'function' ? window.getSelection() : null;
        const hadSelection = !!selection && selection.rangeCount > 0 && !selection.isCollapsed;
        try {
          selection?.removeAllRanges();
        } catch (_) {}
        try {
          document.selection?.empty?.();
        } catch (_) {}
        return hadSelection;
      };

      const hadSelection = clearSelection();
      document.querySelectorAll('img').forEach((image) => {
        image.draggable = false;
      });

      const isTrainMarker = (node) => {
        if (!node || node.nodeType !== 1 || typeof node.matches !== 'function') {
          return false;
        }
        return node.matches('.tip[tabindex], [class^="T04"][tabindex], [class*=" T04"][tabindex]');
      };

      const active = document.activeElement;
      if (isTrainMarker(active) && typeof active.blur === 'function') {
        active.blur();
      }

      if (!window.__dashboardSmssFocusCleanupBound__) {
        window.__dashboardSmssFocusCleanupBound__ = true;
        window.__dashboardClearSmssSelection__ = clearSelection;
        document.addEventListener('selectstart', (event) => {
          event.preventDefault();
        }, true);
        document.addEventListener('dragstart', (event) => {
          const target = event.target;
          if (target?.closest?.('img, .tip, [class^="T04"], [class*=" T04"]')) {
            event.preventDefault();
          }
        }, true);
        document.addEventListener('mousedown', () => {
          window.__dashboardClearSmssSelection__?.();
        }, true);
        document.addEventListener('focusin', (event) => {
          const target = event.target;
          if (isTrainMarker(target) && typeof target.blur === 'function') {
            setTimeout(() => target.blur(), 0);
          }
        }, true);
      }

      const selectionAfter = typeof window.getSelection === 'function' ? window.getSelection() : null;
      return {
        installed: true,
        hadSelection,
        rangeCountAfter: selectionAfter?.rangeCount || 0,
        selectionCollapsedAfter: selectionAfter?.isCollapsed !== false
      };
    })();
  `;

  return els.browserView.executeJavaScript(script, false).catch(() => null);
}

function ratioFromPercent(leftPercent) {
  const clamped = Math.min(90, Math.max(10, leftPercent));
  let left = Math.round(clamped / 10);
  let right = 10 - left;
  if (left < 1) {
    left = 1;
    right = 9;
  }
  if (right < 1) {
    left = 9;
    right = 1;
  }
  return `${left}:${right}`;
}

function getPlayableIndex(startIndex) {
  const list = state.draftConfig.player.playlist;
  if (!list.length) {
    return -1;
  }

  for (let offset = 0; offset < list.length; offset += 1) {
    const idx = (startIndex + offset) % list.length;
    const item = list[idx];
    if (isPlaylistItemPlayable(item)) {
      return idx;
    }
  }
  return -1;
}

function getPlayableCount(list = state.draftConfig.player.playlist) {
  return list.filter((item) => isPlaylistItemPlayable(item)).length;
}

function getPlaylistItemPublishState(item, today = new Date()) {
  if (item?.missing) {
    return { playable: false, label: '⚠ 누락', className: 'warn' };
  }

  const publishState = getNoticePublishState(item, today);
  const labels = {
    'invalid-period': { label: '기간 오류', className: 'warn' },
    scheduled: { label: '게시 전', className: 'muted' },
    ended: { label: '게시 종료', className: 'muted' },
    active: { label: '게시 중', className: '' },
    normal: { label: '정상', className: '' }
  };
  return {
    playable: publishState.playable,
    ...(labels[publishState.code] || labels.normal)
  };
}

function refreshNoticePublishState() {
  if (!state.draftConfig?.player?.playlist) {
    return;
  }
  renderPlaylist();
  showSlide(state.currentIndex, { force: true });
}

function scheduleNoticePublishStateRefresh() {
  if (state.noticePublishTimer) {
    clearTimeout(state.noticePublishTimer);
  }
  const now = new Date();
  state.noticePublishTimer = setTimeout(() => {
    state.noticePublishTimer = null;
    const current = new Date();
    if (state.draftConfig?.player?.playlist?.some(item =>
      getNoticePublishState(item, now).code !== getNoticePublishState(item, current).code)) {
      applyLayout();
      refreshNoticePublishState();
    }
    scheduleNoticePublishStateRefresh();
  }, 60000 - now.getTime() % 60000);
}

function isPlaylistItemPlayable(item) {
  return !item.fullscreenNotice && getPlaylistItemPublishState(item).playable && !state.runtimeUnplayableSlides.has(getSlideKey(item));
}

function markSlideRuntimeUnplayable(item) {
  if (!item) {
    return;
  }
  state.runtimeUnplayableSlides.add(getSlideKey(item));
  applyLayout();
  const list = state.draftConfig?.player?.playlist || [];
  const nextIndex = list.length ? getPlayableIndex((state.currentIndex + 1) % list.length) : -1;
  if (nextIndex >= 0) {
    showSlide(nextIndex, { force: true });
  } else {
    showEmptyState();
  }
}

function clearSlideTimer() {
  if (state.slideTimer) {
    clearTimeout(state.slideTimer);
    state.slideTimer = null;
  }
}

function getSlideKey(item) {
  return item ? `${item.type}:${item.path}` : '';
}

function applyTransitionClass(element) {
  element.classList.remove('anim-fade', 'anim-slide');
  if (state.draftConfig.player.transition === 'fade') {
    // Reflow forces animation retrigger on repeated same element display.
    void element.offsetWidth;
    element.classList.add('anim-fade');
  }
  if (state.draftConfig.player.transition === 'slide') {
    void element.offsetWidth;
    element.classList.add('anim-slide');
  }
}

function hideMediaElements() {
  els.slideImage.onload = els.slideImage.onerror = null;
  els.slideVideo.onended = els.slideVideo.onerror = null;
  els.slideImage.classList.remove('active');
  els.slideVideo.classList.remove('active');
  els.slideVideo.pause();
  els.slideVideo.removeAttribute('src');
  els.slideVideo.load();
  state.videoAdvanceAllowedAt = 0;
  state.activeSlideKey = '';
}

const fullscreenEntries = new Map();
let fullscreenPlayback = null;
let nextFullscreenAllowed = 0;
const FULLSCREEN_VIDEO_FADE_MS = 600;

function fadeOutFullscreenVideo(playback, remaining = FULLSCREEN_VIDEO_FADE_MS) {
  if (playback !== fullscreenPlayback || playback.fadeTimer) return;
  const duration = Math.max(1, Math.min(playback.fadeMs, remaining));
  const media = playback.media;
  const opacity = getComputedStyle(media).opacity;
  playback.animation?.cancel();
  playback.animation = media.animate([{ opacity }, { opacity: 0 }], {
    duration, easing: 'ease-in-out', fill: 'forwards'
  });
  playback.fadeTimer = setTimeout(() => finishFullscreen(playback), duration);
}

function finishFullscreen(playback) {
  if (playback !== fullscreenPlayback) return;
  fullscreenPlayback = null;
  clearTimeout(playback.fadeTimer);
  playback.animation?.cancel();
  const now = Date.now();
  playback.entry.due = now + playback.entry.interval;
  nextFullscreenAllowed = now + Math.min(5000, playback.entry.interval);
  const media = playback.media;
  media.onload = media.onplaying = media.onended = media.onerror = null;
  media.remove();
  if (media.tagName === 'VIDEO') {
    media.pause();
    media.removeAttribute('src');
    media.load();
  }
  if (playback.visible && !state.isPaused) showSlide(state.currentIndex);
}

function startFullscreen(entry, item) {
  const video = item.type === 'video';
  const media = document.createElement(video ? 'video' : 'img');
  const playback = { entry, media, visible: false, deadline: Date.now() + 15000, position: -1, progressAt: Date.now() };
  fullscreenPlayback = playback;
  const finish = () => finishFullscreen(playback);
  function reveal() {
    if (fullscreenPlayback !== playback || playback.visible) return;
    playback.visible = true;
    playback.progressAt = Date.now();
    playback.deadline = video && item.playToEnd ? Infinity : Date.now() + Math.min(86400, Math.max(1, Number(item.duration) || 5)) * 1000;
    clearSlideTimer();
    els.slideVideo.pause();
    media.showPopover?.();
    media.classList.add('visible');
    if (video) {
      const naturalMs = Number.isFinite(media.duration) ? media.duration * 1000 : Infinity;
      const displayMs = Math.min(naturalMs, playback.deadline - playback.progressAt);
      playback.fadeMs = Math.max(1, Math.min(FULLSCREEN_VIDEO_FADE_MS, displayMs / 2));
      playback.animation = media.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: playback.fadeMs, easing: 'ease-in-out'
      });
    }
  }
  if (typeof media.showPopover === 'function') media.popover = 'manual';
  media.className = 'fullscreen-notice-media';
  media.onerror = finish;
  media.onended = () => playback.visible ? fadeOutFullscreenVideo(playback) : finish();
  if (video) {
    media.muted = true;
    media.playsInline = true;
    media.onplaying = reveal;
  } else media.onload = reveal;
  document.body.appendChild(media);
  media.src = pathToFileUrl(item.path);
  if (video) media.play().catch(finish);
}

function updateFullscreenPlayback() {
  const list = state.draftConfig?.player?.playlist;
  if (!list) return;
  if (!fullscreenEntries.size && !fullscreenPlayback && !list.some(item => item.fullscreenNotice)) return;
  const now = Date.now();
  const currentDate = new Date(now);
  const seen = new Set();
  const occurrences = new Map();
  let candidate;
  for (const item of list) {
    if (!item.fullscreenNotice) continue;
    const count = occurrences.get(item.path) || 0;
    occurrences.set(item.path, count + 1);
    const key = JSON.stringify([item.path, count, item.type, item.repeatSeconds, item.duration, item.playToEnd,
      item.publishStartDate, item.publishStartTime, item.publishEndDate, item.publishEndTime]);
    seen.add(key);
    const status = getNoticePublishState(item, currentDate).code;
    let entry = fullscreenEntries.get(key);
    if (!entry) {
      const interval = normalizeFullscreenOptions(item).repeatSeconds * 1000;
      entry = { key, interval, due: now + interval };
      fullscreenEntries.set(key, entry);
    }
    if (entry.status === 'scheduled' && status === 'active') entry.due = now;
    entry.status = status;
    entry.eligible = status === 'active' && !item.missing;
    if (entry.eligible && entry.due <= now && (!candidate || entry.due < candidate.entry.due)) candidate = { entry, item };
  }
  for (const key of fullscreenEntries.keys()) {
    if (!seen.has(key)) fullscreenEntries.delete(key);
  }
  const blocked = state.isPaused || isAnyPanelOpen();
  const p = fullscreenPlayback;
  if (p) {
    const video = p.visible && p.media.tagName === 'VIDEO';
    if (video && p.position !== p.media.currentTime) {
      p.position = p.media.currentTime;
      p.progressAt = now;
    }
    if (blocked || !p.entry.eligible || fullscreenEntries.get(p.entry.key) !== p.entry
      || (video && now - p.progressAt > 15000)) {
      finishFullscreen(p);
    } else if (video) {
      const mediaRemaining = Number.isFinite(p.media.duration)
        ? (p.media.duration - p.media.currentTime) * 1000 : Infinity;
      const remaining = Math.min(mediaRemaining, p.deadline - now);
      if (remaining <= p.fadeMs) fadeOutFullscreenVideo(p, remaining > 0 ? remaining : p.fadeMs);
    } else if (now >= p.deadline) {
      finishFullscreen(p);
    }
  } else if (!blocked && candidate && now >= nextFullscreenAllowed) {
    startFullscreen(candidate.entry, candidate.item);
  }
}

function showEmptyState() {
  hideMediaElements();
  const list = state.draftConfig?.player?.playlist || [];
  const hasConfiguredNotice = list.some(item => !item.fullscreenNotice);
  els.panelMedia?.classList.add('media-empty');
  els.emptyState.style.display = 'block';
  if (els.emptyStateTitle) {
    els.emptyStateTitle.textContent = hasConfiguredNotice
      ? '현재 재생 가능한 공지가 없습니다.'
      : '표시할 공지가 없습니다.';
  }
  if (els.emptyStateDetail) {
    els.emptyStateDetail.textContent = hasConfiguredNotice
      ? '게시 일정과 파일 상태를 확인해 주세요.'
      : '상단의 ‘공지’에서 이미지나 동영상을 추가하세요.';
  }
  els.slideCaption.textContent = '';
}

function scheduleNext(ms) {
  clearSlideTimer();
  state.slideTimer = setTimeout(() => {
    nextSlide();
  }, ms);
}

function showSlide(index, options = {}) {
  applyLayout();
  if (fullscreenPlayback?.visible) return;
  const { force = false } = options;
  const list = state.draftConfig.player.playlist;
  if (!list.length) {
    showEmptyState();
    return;
  }

  const playableIndex = getPlayableIndex(index);
  if (playableIndex < 0) {
    showEmptyState();
    return;
  }

  state.currentIndex = playableIndex;
  const item = list[playableIndex];
  const hasMultiplePlayableSlides = getPlayableCount(list) > 1;
  const slideKey = getSlideKey(item);
  const alreadyActive = state.activeSlideKey === slideKey
    && ((item.type === 'image' && els.slideImage.classList.contains('active'))
      || (item.type === 'video' && els.slideVideo.classList.contains('active')));

  if (!force && alreadyActive) {
    els.slideCaption.textContent = `${getFilename(item.path)} (${item.type})`;
    if (hasMultiplePlayableSlides && item.type === 'image' && !state.isPaused && !state.slideTimer) {
      const durationMs = Math.max(1, Number(item.duration) || 5) * 1000;
      scheduleNext(durationMs);
    }
    if (item.type === 'video' && !state.isPaused && els.slideVideo.paused) {
      resumeSlideVideo(item);
    }
    return;
  }

  hideMediaElements();
  els.panelMedia?.classList.remove('media-empty');
  els.emptyState.style.display = 'none';
  els.slideCaption.textContent = `${getFilename(item.path)} (${item.type})`;

  if (item.type === 'image') {
    els.slideImage.onload = () => state.runtimeUnplayableSlides.delete(slideKey);
    els.slideImage.onerror = () => markSlideRuntimeUnplayable(item);
    els.slideImage.src = pathToFileUrl(item.path);
    els.slideImage.classList.add('active');
    state.activeSlideKey = slideKey;
    if (hasMultiplePlayableSlides) {
      applyTransitionClass(els.slideImage);
    }

    if (hasMultiplePlayableSlides && !state.isPaused) {
      const durationMs = Math.max(1, Number(item.duration) || 5) * 1000;
      scheduleNext(durationMs);
    }
    return;
  }

  els.slideVideo.src = pathToFileUrl(item.path);
  els.slideVideo.classList.add('active');
  state.activeSlideKey = slideKey;
  state.videoAdvanceAllowedAt = performance.now() + (Math.max(1, Number(item.duration) || 30) * 1000);
  if (hasMultiplePlayableSlides) {
    applyTransitionClass(els.slideVideo);
  }

  els.slideVideo.onended = () => {
    if (state.isPaused) {
      return;
    }
    if (!hasMultiplePlayableSlides || performance.now() < state.videoAdvanceAllowedAt) {
      els.slideVideo.currentTime = 0;
      resumeSlideVideo(item);
      return;
    }
    nextSlide();
  };

  els.slideVideo.onerror = () => markSlideRuntimeUnplayable(item);

  resumeSlideVideo(item);
}

function resumeSlideVideo(item) {
  const slideKey = getSlideKey(item);
  els.slideVideo.play().catch((error) => {
    if (error.name === 'AbortError' || state.activeSlideKey !== slideKey) return;
    markSlideRuntimeUnplayable(item);
  });
}

function nextSlide() {
  clearSlideTimer();
  const list = state.draftConfig.player.playlist;
  if (!list.length) {
    showEmptyState();
    return;
  }
  if (getPlayableCount(list) <= 1) {
    return;
  }
  const nextIndex = (state.currentIndex + 1) % list.length;
  showSlide(nextIndex, { force: true });
}

let mediaValidationGeneration = 0;

async function refreshMissingFlags() {
  const generation = ++mediaValidationGeneration;
  state.runtimeUnplayableSlides.clear();
  const list = state.draftConfig.player.playlist;
  if (!list.length) {
    applyLayout();
    renderPlaylist();
    showSlide(0);
    await syncDraftState();
    return;
  }

  const validation = await window.desktopAPI.validateMediaPaths(list.map((item) => item.path));
  if (generation !== mediaValidationGeneration || list !== state.draftConfig.player.playlist) return;
  const map = new Map(validation.map((v) => [v.path, v]));

  for (const item of list) {
    const result = map.get(item.path);
    if (!result) continue;
    item.path = result.resolvedPath || item.path;
    item.missing = !result.exists;
  }

  applyLayout();
  renderPlaylist();
  showSlide(state.currentIndex);
  await syncDraftState();
}

function isNoticeAutoHideEnabled() {
  return normalizeLayoutSettings(state.draftConfig?.layout).hideNoticeWhenEmpty;
}

function shouldHideNoticePanel() {
  const list = state.draftConfig?.player?.playlist || [];
  return isNoticeAutoHideEnabled() && getPlayableCount(list) === 0;
}

function applySplitByRatio(splitRatio) {
  if (shouldHideNoticePanel()) {
    state.noticePanelHidden = true;
    els.splitRoot.classList.add('notice-hidden');
    els.splitRoot.style.gridTemplateColumns = '1fr';
    return;
  }

  state.noticePanelHidden = false;
  els.splitRoot.classList.remove('notice-hidden');
  const [left, right] = parseRatio(splitRatio);
  els.splitRoot.style.gridTemplateColumns = `${left}fr 8px ${right}fr`;
}

function applyLayout() {
  if (!state.draftConfig) {
    return;
  }
  state.draftConfig.layout = normalizeLayoutSettings(state.draftConfig.layout);
  applySplitByRatio(state.draftConfig.layout.splitRatio);
  els.splitRoot.classList.remove('bordered');
  els.splitRoot.classList.remove('swapped');
  renderDragReplayStatus();
}

function normalizeZoomPercent(value) {
  return normalizeBrowserZoomPercent(value);
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clampRatio(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return null;
  }
  return Math.min(1, Math.max(0, numeric));
}

function normalizeDragReplayGesture(rawGesture) {
  if (!rawGesture || typeof rawGesture !== 'object') {
    return null;
  }

  const startXRatio = clampRatio(rawGesture.startXRatio);
  const startYRatio = clampRatio(rawGesture.startYRatio);
  const endXRatio = clampRatio(rawGesture.endXRatio);
  const endYRatio = clampRatio(rawGesture.endYRatio);
  if ([startXRatio, startYRatio, endXRatio, endYRatio].some((value) => value === null)) {
    return null;
  }

  const durationMs = Number.parseInt(rawGesture.durationMs, 10);
  return {
    startXRatio,
    startYRatio,
    endXRatio,
    endYRatio,
    durationMs: Math.min(5000, Math.max(120, Number.isFinite(durationMs) ? durationMs : 700))
  };
}

function scaleDragReplayGestureForHiddenNotice(gesture, splitRatio = defaultConfig.layout.splitRatio) {
  const normalized = normalizeDragReplayGesture(gesture);
  if (!normalized) {
    return null;
  }
  const browserWidthRatio = getBrowserWidthRatioFromSplitRatio(splitRatio);
  return normalizeDragReplayGesture({
    ...normalized,
    startXRatio: normalized.startXRatio * browserWidthRatio,
    endXRatio: normalized.endXRatio * browserWidthRatio
  });
}

function normalizeDragReplayProfile(rawProfile, fallbackGesture) {
  const source = rawProfile && typeof rawProfile === 'object' ? rawProfile : {};
  const fallback = normalizeDragReplayGesture(fallbackGesture);
  const defaultGesture = normalizeDragReplayGesture(source.defaultGesture) || fallback;
  const gesture = hasOwn(source, 'gesture')
    ? normalizeDragReplayGesture(source.gesture) || defaultGesture
    : defaultGesture;
  return {
    gesture,
    defaultGesture
  };
}

function normalizeDragReplaySettings(rawSettings, splitRatio = defaultConfig.layout.splitRatio) {
  const defaultDragReplay = defaultConfig.browser?.dragReplay || { enabled: false, profiles: {} };
  const source = rawSettings && typeof rawSettings === 'object' ? rawSettings : defaultDragReplay;

  const defaultVisibleGesture = normalizeDragReplayGesture(defaultDragReplay.profiles?.noticeVisible?.defaultGesture)
    || normalizeDragReplayGesture(defaultDragReplay.profiles?.noticeVisible?.gesture)
    || normalizeDragReplayGesture(DEFAULT_DRAG_REPLAY_GESTURE);
  const defaultHiddenGesture = normalizeDragReplayGesture(defaultDragReplay.profiles?.noticeHidden?.defaultGesture)
    || normalizeDragReplayGesture(defaultDragReplay.profiles?.noticeHidden?.gesture)
    || normalizeDragReplayGesture(DEFAULT_HIDDEN_NOTICE_DRAG_REPLAY_GESTURE)
    || scaleDragReplayGestureForHiddenNotice(defaultVisibleGesture, splitRatio);

  let noticeVisible;
  let noticeHidden;
  if (source.profiles && typeof source.profiles === 'object') {
    noticeVisible = normalizeDragReplayProfile(source.profiles.noticeVisible, defaultVisibleGesture);
    noticeHidden = normalizeDragReplayProfile(
      source.profiles.noticeHidden,
      scaleDragReplayGestureForHiddenNotice(noticeVisible.gesture, splitRatio) || defaultHiddenGesture
    );
  } else {
    const legacyDefaultGesture = normalizeDragReplayGesture(source.defaultGesture)
      || normalizeDragReplayGesture(source.gesture)
      || defaultVisibleGesture;
    const legacyGesture = hasOwn(source, 'gesture')
      ? normalizeDragReplayGesture(source.gesture) || legacyDefaultGesture
      : legacyDefaultGesture;
    noticeVisible = {
      gesture: legacyGesture,
      defaultGesture: legacyDefaultGesture
    };
    noticeHidden = {
      gesture: scaleDragReplayGestureForHiddenNotice(legacyGesture, splitRatio) || defaultHiddenGesture,
      defaultGesture: scaleDragReplayGestureForHiddenNotice(legacyDefaultGesture, splitRatio) || defaultHiddenGesture
    };
  }

  return {
    enabled: hasOwn(source, 'enabled') ? !!source.enabled : !!defaultDragReplay.enabled,
    profiles: {
      noticeVisible,
      noticeHidden
    }
  };
}

function normalizeTrainInfoAutoRefreshIntervalHours(value) {
  const numeric = Number.parseFloat(value);
  if (!Number.isFinite(numeric)) {
    return defaultConfig.browser?.autoRefresh?.intervalHours || 6;
  }
  return Math.min(168, Math.max(1, Math.round(numeric * 10) / 10));
}

function normalizeTrainInfoAutoRefreshSettings(rawSettings) {
  const defaultAutoRefresh = defaultConfig.browser?.autoRefresh || { enabled: true, intervalHours: 6 };
  const source = rawSettings && typeof rawSettings === 'object' ? rawSettings : defaultAutoRefresh;
  return {
    enabled: !!source.enabled,
    intervalHours: normalizeTrainInfoAutoRefreshIntervalHours(source.intervalHours)
  };
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj || {}, key);
}

let activeHelpTooltipAnchor = null;
let helpTooltipGlobalEventsBound = false;

function getHelpTooltipLayer() {
  let layer = document.getElementById('globalHelpTooltip');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'globalHelpTooltip';
    layer.className = 'global-help-tooltip hidden';
    layer.setAttribute('role', 'tooltip');
    document.body.append(layer);
  }
  return layer;
}

function getHelpTooltipText(tooltip) {
  return tooltip?.dataset?.tooltip || tooltip?.getAttribute('aria-label') || '';
}

function clampTooltipPosition(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function positionHelpTooltip(anchor) {
  const text = getHelpTooltipText(anchor);
  const layer = getHelpTooltipLayer();
  if (!anchor || !text) {
    layer.classList.add('hidden');
    return;
  }

  const viewportMargin = 12;
  layer.textContent = text;
  layer.style.maxWidth = `${Math.max(180, Math.min(320, window.innerWidth - (viewportMargin * 2)))}px`;
  layer.style.left = '0px';
  layer.style.top = '0px';
  layer.classList.remove('hidden');

  const anchorRect = anchor.getBoundingClientRect();
  const layerRect = layer.getBoundingClientRect();
  const left = clampTooltipPosition(
    anchorRect.left + (anchorRect.width / 2) - (layerRect.width / 2),
    viewportMargin,
    window.innerWidth - layerRect.width - viewportMargin
  );
  let top = anchorRect.top - layerRect.height - 10;
  if (top < viewportMargin) {
    top = anchorRect.bottom + 10;
  }
  top = clampTooltipPosition(top, viewportMargin, window.innerHeight - layerRect.height - viewportMargin);

  layer.style.left = `${Math.round(left)}px`;
  layer.style.top = `${Math.round(top)}px`;
}

function showHelpTooltip(event) {
  activeHelpTooltipAnchor = event.currentTarget;
  positionHelpTooltip(activeHelpTooltipAnchor);
}

function hideHelpTooltip(event = null) {
  if (event && activeHelpTooltipAnchor && event.currentTarget !== activeHelpTooltipAnchor) {
    return;
  }
  activeHelpTooltipAnchor = null;
  getHelpTooltipLayer().classList.add('hidden');
}

function bindGlobalHelpTooltipEvents() {
  if (helpTooltipGlobalEventsBound) {
    return;
  }
  helpTooltipGlobalEventsBound = true;
  window.addEventListener('resize', () => {
    if (activeHelpTooltipAnchor) {
      positionHelpTooltip(activeHelpTooltipAnchor);
    }
  });
  document.addEventListener('scroll', () => {
    if (activeHelpTooltipAnchor) {
      positionHelpTooltip(activeHelpTooltipAnchor);
    }
  }, true);
}

function bindHelpTooltipBehavior(tooltip) {
  if (!tooltip || tooltip.dataset.helpTooltipBound === 'true') {
    return;
  }

  tooltip.dataset.helpTooltipBound = 'true';
  tooltip.addEventListener('mouseenter', showHelpTooltip);
  tooltip.addEventListener('focus', showHelpTooltip);
  tooltip.addEventListener('mouseleave', hideHelpTooltip);
  tooltip.addEventListener('blur', hideHelpTooltip);
  tooltip.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      hideHelpTooltip();
      tooltip.blur();
    }
  });
}

function createHelpTooltip(text) {
  const tooltip = document.createElement('span');
  tooltip.className = 'tooltip-help';
  tooltip.dataset.helpManaged = 'true';
  tooltip.tabIndex = 0;
  tooltip.setAttribute('aria-label', text);
  tooltip.dataset.tooltip = text;
  tooltip.textContent = '?';
  bindHelpTooltipBehavior(tooltip);
  return tooltip;
}

function setHelpTooltipText(tooltip, text) {
  tooltip.setAttribute('aria-label', text);
  tooltip.dataset.tooltip = text;
  if (tooltip === activeHelpTooltipAnchor) {
    positionHelpTooltip(tooltip);
  }
}

function getDirectLabelTextNode(label) {
  return [...label.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
}

function ensureFieldLabelHeading(label) {
  let heading = label.querySelector(':scope > .field-label-heading');
  if (heading) {
    return heading;
  }

  const textNode = getDirectLabelTextNode(label);
  const labelText = textNode ? textNode.textContent.trim() : '';
  if (textNode) {
    textNode.remove();
  }

  heading = document.createElement('span');
  heading.className = 'field-label-heading';
  if (labelText) {
    const text = document.createElement('span');
    text.textContent = labelText;
    heading.append(text);
  }
  label.prepend(heading);
  return heading;
}

function addHelpTooltipToLabel(label, text) {
  if (!label || !text) {
    return;
  }

  const existing = label.querySelector(':scope > .tooltip-help, :scope > .field-label-heading > .tooltip-help');
  if (existing) {
    existing.dataset.helpManaged = 'true';
    setHelpTooltipText(existing, text);
    return;
  }

  const tooltip = createHelpTooltip(text);
  if (label.classList.contains('checkbox-row')) {
    label.append(tooltip);
    return;
  }

  ensureFieldLabelHeading(label).append(tooltip);
}

function addHelpTooltipToButton(button, text) {
  if (!button || !text || button.dataset.helpAttached === 'true') {
    return;
  }
  button.dataset.helpAttached = 'true';
  button.insertAdjacentElement('afterend', createHelpTooltip(text));
}

function applySettingsHelpTooltips() {
  bindGlobalHelpTooltipEvents();
  Object.entries(SETTING_HELP_TEXTS).forEach(([controlId, text]) => {
    const control = document.getElementById(controlId);
    if (!control) {
      return;
    }

    if (control.tagName === 'BUTTON') {
      addHelpTooltipToButton(control, text);
      return;
    }

    addHelpTooltipToLabel(control.closest('label'), text);
  });

  document.querySelectorAll('.tooltip-help').forEach(bindHelpTooltipBehavior);
}

function normalizeWindowSettings(rawSettings) {
  const defaults = defaultConfig.window || {};
  const source = rawSettings && typeof rawSettings === 'object' ? rawSettings : {};
  return {
    ...defaults,
    ...source,
    alwaysOnTop: hasOwn(source, 'alwaysOnTop') ? !!source.alwaysOnTop : !!defaults.alwaysOnTop,
    preventMinimize: hasOwn(source, 'preventMinimize') ? !!source.preventMinimize : !!defaults.preventMinimize,
    autoStart: hasOwn(source, 'autoStart') ? !!source.autoStart : !!defaults.autoStart,
    startFullscreen: hasOwn(source, 'startFullscreen') ? !!source.startFullscreen : !!defaults.startFullscreen
  };
}

function getDraftMaintenanceSettings() {
  return normalizeMaintenanceSettings(state.draftConfig?.maintenance || defaultConfig.maintenance);
}

function isAutomaticWorkSuspended(now = new Date()) {
  return isWithinUnavailableWindow(now, getDraftMaintenanceSettings());
}

function scheduleMaintenanceResume() {
  if (state.maintenanceResumeTimer) {
    return;
  }

  const delayMs = getDelayUntilUnavailableWindowEnds(new Date(), getDraftMaintenanceSettings());
  if (!delayMs) {
    return;
  }

  state.maintenanceResumeTimer = setTimeout(() => {
    state.maintenanceResumeTimer = null;
    renderMaintenanceStatus();
    scheduleTrainInfoAutoRefresh();
    updateBackgroundWidgetTasks({ forceWeather: true });
  }, delayMs + 1000);
}

function clearMaintenanceResumeTimer() {
  if (state.maintenanceResumeTimer) {
    clearTimeout(state.maintenanceResumeTimer);
    state.maintenanceResumeTimer = null;
  }
}

function applyBrowserSettings() {
  const normalized = normalizeUrl(state.draftConfig.browser.url);
  state.draftConfig.browser.url = normalized;
  resetAutoLine4Activation(normalized);
  if (isSeoulMetroTrainInfoUrl(normalized)) {
    markSmssPostWatchdogBaseline();
  }
  syncWebviewPopupPermission();
  loadBrowserUrlInWebview(normalized);
  applyBrowserZoom();
  suppressInPagePopups();
  clearSmssFocusArtifacts();
  scheduleAutoActivateLine4(900);
}

function applyBrowserZoom() {
  const zoomPercent = normalizeZoomPercent(state.draftConfig?.browser?.zoomPercent);
  setBrowserZoomPercent(zoomPercent, { applyToWebview: true, syncDraft: false });
}

async function setBrowserZoomPercent(value, options = {}) {
  const { applyToWebview = false, syncDraft = false } = options;
  const zoomPercent = normalizeZoomPercent(value);
  state.draftConfig.browser = {
    ...state.draftConfig.browser,
    zoomPercent
  };
  if (els.zoomStatus) {
    els.zoomStatus.textContent = `${zoomPercent}%`;
  }
  if (els.inputZoomPercent) {
    els.inputZoomPercent.value = zoomPercent;
  }

  if (applyToWebview && els.browserView && typeof els.browserView.setZoomFactor === 'function') {
    try {
      els.browserView.setZoomFactor(zoomPercent / 100);
    } catch (_) {
      // Webview may not be ready yet.
    }
  }
  markUserActive();
  if (syncDraft) {
    await syncDraftState();
  }
}

function getDraftDragReplaySettings() {
  return normalizeDragReplaySettings(
    state.draftConfig?.browser?.dragReplay,
    state.draftConfig?.layout?.splitRatio
  );
}

function getDragReplayControls(profileKey) {
  return els.dragReplayProfiles?.[profileKey] || {};
}

function getActiveDragReplayProfileKey() {
  return state.noticePanelHidden ? 'noticeHidden' : 'noticeVisible';
}

function getDraftDragReplayProfile(profileKey = getActiveDragReplayProfileKey()) {
  const settings = getDraftDragReplaySettings();
  return settings.profiles?.[profileKey] || settings.profiles?.noticeVisible || {
    gesture: normalizeDragReplayGesture(DEFAULT_DRAG_REPLAY_GESTURE),
    defaultGesture: normalizeDragReplayGesture(DEFAULT_DRAG_REPLAY_GESTURE)
  };
}

function getActiveDraftDragReplaySettings() {
  const settings = getDraftDragReplaySettings();
  const profileKey = getActiveDragReplayProfileKey();
  const profile = getDraftDragReplayProfile(profileKey);
  return {
    ...settings,
    profileKey,
    gesture: profile.gesture,
    defaultGesture: profile.defaultGesture
  };
}

function getDraftDragReplayDefaultGesture(profileKey = getActiveDragReplayProfileKey()) {
  return getDraftDragReplayProfile(profileKey).defaultGesture
    || normalizeDragReplayGesture(DEFAULT_DRAG_REPLAY_GESTURE);
}

function setDraftDragReplaySettings(nextSettings = {}, profileKey = getActiveDragReplayProfileKey()) {
  const current = getDraftDragReplaySettings();
  const profiles = deepClone(current.profiles || {});
  const currentProfile = profiles[profileKey] || getDraftDragReplayProfile(profileKey);

  if (nextSettings.profiles && typeof nextSettings.profiles === 'object') {
    DRAG_REPLAY_PROFILE_KEYS.forEach((key) => {
      profiles[key] = normalizeDragReplayProfile(nextSettings.profiles[key], current.profiles?.[key]?.defaultGesture);
    });
  } else if (DRAG_REPLAY_PROFILE_KEYS.includes(profileKey)) {
    const hasDefaultGesture = Object.prototype.hasOwnProperty.call(nextSettings, 'defaultGesture');
    const defaultGesture = hasDefaultGesture
      ? normalizeDragReplayGesture(nextSettings.defaultGesture) || currentProfile.defaultGesture
      : currentProfile.defaultGesture;
    const hasGesture = Object.prototype.hasOwnProperty.call(nextSettings, 'gesture');
    const gesture = hasGesture
      ? normalizeDragReplayGesture(nextSettings.gesture) || defaultGesture
      : currentProfile.gesture || defaultGesture;
    profiles[profileKey] = {
      gesture,
      defaultGesture
    };
  }

  state.draftConfig.browser = {
    ...(state.draftConfig.browser || {}),
    dragReplay: {
      enabled: Object.prototype.hasOwnProperty.call(nextSettings, 'enabled') ? !!nextSettings.enabled : current.enabled,
      profiles
    }
  };
}

function getDraftTrainInfoAutoRefreshSettings() {
  return normalizeTrainInfoAutoRefreshSettings(state.draftConfig?.browser?.autoRefresh);
}

function setDraftTrainInfoAutoRefreshSettings(nextSettings = {}) {
  const current = getDraftTrainInfoAutoRefreshSettings();
  state.draftConfig.browser = {
    ...(state.draftConfig.browser || {}),
    autoRefresh: {
      enabled: Object.prototype.hasOwnProperty.call(nextSettings, 'enabled') ? !!nextSettings.enabled : current.enabled,
      intervalHours: Object.prototype.hasOwnProperty.call(nextSettings, 'intervalHours')
        ? normalizeTrainInfoAutoRefreshIntervalHours(nextSettings.intervalHours)
        : current.intervalHours
    }
  };
}

function renderMaintenanceStatus() {
  const settings = getDraftMaintenanceSettings();
  if (els.checkAutoUpdateEnabled) {
    els.checkAutoUpdateEnabled.checked = !!settings.autoUpdateEnabled;
  }
  if (els.inputUpdateTime) {
    els.inputUpdateTime.value = settings.updateTime;
  }
  if (els.inputUnavailableStartTime) {
    els.inputUnavailableStartTime.value = settings.unavailableStartTime;
  }
  if (els.inputUnavailableEndTime) {
    els.inputUnavailableEndTime.value = settings.unavailableEndTime;
  }
  if (!els.maintenanceStatus) {
    return;
  }

  const unavailableLabel = getUnavailableWindowLabel(settings);
  if (isTimeWithinUnavailableWindow(settings.updateTime, settings)) {
    els.maintenanceStatus.textContent = `업데이트 시간이 자동 작업 보류 시간대(${unavailableLabel}) 안에 있습니다. 자동 업데이트 시간을 앞당겨 주세요.`;
    return;
  }
  if (isAutomaticWorkSuspended()) {
    els.maintenanceStatus.textContent = `자동 작업 보류 시간대(${unavailableLabel})입니다. 자동 업데이트와 자동 갱신을 보류합니다.`;
    return;
  }
  els.maintenanceStatus.textContent = `업데이트 ${settings.updateTime} / PC 종료 ${settings.unavailableStartTime} / PC 부팅 ${settings.unavailableEndTime}`;
}

function formatUpdateStatus(status = state.updateStatus) {
  if (!status) {
    return '업데이트 상태 확인 중';
  }
  const parts = [status.message || '업데이트 대기 중'];
  if (status.nextCheckAt) {
    const next = new Date(status.nextCheckAt);
    if (!Number.isNaN(next.getTime())) {
      parts.push(`다음 확인 ${next.toLocaleString('ko-KR', { hour: '2-digit', minute: '2-digit', month: '2-digit', day: '2-digit' })}`);
    }
  }
  if (status.error) {
    parts.push(`오류: ${status.error}`);
  }
  return parts.join(' / ');
}

function renderUpdateStatus(status = state.updateStatus) {
  state.updateStatus = status || state.updateStatus;
  if (els.updateStatusText) {
    els.updateStatusText.textContent = formatUpdateStatus(state.updateStatus);
  }
  if (els.btnInstallUpdate) {
    const canInstall = state.updateStatus?.state === 'downloaded'
      || state.updateStatus?.state === 'available'
      || state.updateStatus?.state === 'not-available'
      || state.updateStatus?.state === 'idle';
    els.btnInstallUpdate.disabled = state.updateStatus?.state === 'checking'
      || state.updateStatus?.state === 'downloading'
      || state.updateStatus?.state === 'installing'
      || state.updateStatus?.supported === false
      || !canInstall;
  }
  if (els.btnCheckForUpdates) {
    els.btnCheckForUpdates.disabled = state.updateStatus?.state === 'checking'
      || state.updateStatus?.state === 'downloading'
      || state.updateStatus?.state === 'installing';
  }
}

async function refreshUpdateStatus() {
  if (typeof window.desktopAPI.getUpdateStatus !== 'function') {
    renderUpdateStatus({
      supported: false,
      state: 'unsupported',
      message: '업데이트 상태 API를 사용할 수 없습니다.'
    });
    return;
  }
  try {
    renderUpdateStatus(await window.desktopAPI.getUpdateStatus());
  } catch (err) {
    renderUpdateStatus({
      supported: false,
      state: 'error',
      message: '업데이트 상태 확인 실패',
      error: err.message || String(err)
    });
  }
}

function formatTrainInfoAutoRefreshHours(hours) {
  const normalized = normalizeTrainInfoAutoRefreshIntervalHours(hours);
  return Number.isInteger(normalized) ? `${normalized}시간` : `${normalized.toFixed(1)}시간`;
}

function renderTrainInfoAutoRefreshStatus() {
  const settings = getDraftTrainInfoAutoRefreshSettings();
  if (els.checkTrainAutoRefreshEnabled) {
    els.checkTrainAutoRefreshEnabled.checked = settings.enabled;
  }
  if (els.inputTrainAutoRefreshHours) {
    els.inputTrainAutoRefreshHours.value = settings.intervalHours;
    els.inputTrainAutoRefreshHours.disabled = !settings.enabled;
  }
  if (!els.trainAutoRefreshStatus) {
    return;
  }

  const baseText = settings.enabled && isAutomaticWorkSuspended()
    ? `자동 새로고침: 자동 작업 보류 시간대(${getUnavailableWindowLabel(getDraftMaintenanceSettings())})라 보류`
    : settings.enabled
      ? `자동 새로고침: ${formatTrainInfoAutoRefreshHours(settings.intervalHours)}마다 실행`
      : '자동 새로고침: 꺼짐';
  const lastRunText = state.trainInfoAutoRefreshLastRunAt
    ? ` / 마지막 실행 ${new Date(state.trainInfoAutoRefreshLastRunAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`
    : '';
  els.trainAutoRefreshStatus.textContent = `${baseText}${lastRunText}`;
}

function clearTrainInfoAutoRefreshTimer() {
  if (state.trainInfoAutoRefreshTimer) {
    clearTimeout(state.trainInfoAutoRefreshTimer);
    state.trainInfoAutoRefreshTimer = null;
  }
}

function scheduleTrainInfoAutoRefresh(delayOverrideMs = null) {
  clearTrainInfoAutoRefreshTimer();
  const settings = getDraftTrainInfoAutoRefreshSettings();
  setDraftTrainInfoAutoRefreshSettings(settings);
  renderTrainInfoAutoRefreshStatus();
  if (!settings.enabled) {
    return;
  }
  if (isAutomaticWorkSuspended()) {
    scheduleMaintenanceResume();
    renderTrainInfoAutoRefreshStatus();
    return;
  }

  const intervalMs = Number.isFinite(delayOverrideMs) && delayOverrideMs > 0
    ? delayOverrideMs
    : Math.max(1, settings.intervalHours) * 60 * 60 * 1000;
  state.trainInfoAutoRefreshTimer = setTimeout(async () => {
    state.trainInfoAutoRefreshTimer = null;
    let completed = false;
    try {
      completed = await runTrainInfoAutoRefresh();
    } catch (err) {
      console.warn('Train info auto refresh failed:', err);
    }

    if (completed) {
      state.trainInfoAutoRefreshRetryAttempts = 0;
      scheduleTrainInfoAutoRefresh();
      return;
    }

    if (isAutomaticWorkSuspended()) {
      state.trainInfoAutoRefreshRetryAttempts = 0;
      scheduleMaintenanceResume();
      renderTrainInfoAutoRefreshStatus();
      return;
    }

    const retryDelay = TRAIN_INFO_AUTO_REFRESH_RETRY_DELAYS_MS[state.trainInfoAutoRefreshRetryAttempts] || null;
    if (retryDelay) {
      state.trainInfoAutoRefreshRetryAttempts += 1;
      logSmssLayoutState('line4-auto-refresh-retry-scheduled', {
        retryAttempt: state.trainInfoAutoRefreshRetryAttempts,
        retryDelayMs: retryDelay
      });
      scheduleTrainInfoAutoRefresh(retryDelay);
      return;
    }

    state.trainInfoAutoRefreshRetryAttempts = 0;
    scheduleTrainInfoAutoRefresh();
  }, intervalMs);
}

async function runTrainInfoAutoRefresh() {
  const settings = getDraftTrainInfoAutoRefreshSettings();
  if (!settings.enabled) {
    return false;
  }
  if (isAutomaticWorkSuspended()) {
    scheduleMaintenanceResume();
    renderTrainInfoAutoRefreshStatus();
    return false;
  }
  state.trainInfoAutoRefreshLastRunAt = new Date().toISOString();
  renderTrainInfoAutoRefreshStatus();
  console.log(`[TRAIN INFO AUTO REFRESH] ${JSON.stringify({
    time: state.trainInfoAutoRefreshLastRunAt,
    intervalHours: settings.intervalHours
  })}`);
  return refreshBrowserAndActivateLine4('auto-refresh');
}

function formatDragReplayPercent(value) {
  return `${Math.round(Number(value) * 100)}%`;
}

function ratioToPercentInputValue(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '';
  }
  return String(Math.round(numeric * 1000) / 10);
}

function ratioFromPercentInput(input) {
  const numeric = Number.parseFloat(input?.value);
  if (!Number.isFinite(numeric)) {
    return null;
  }
  return clampRatio(numeric / 100);
}

function formatDragReplayGesture(gesture) {
  const normalized = normalizeDragReplayGesture(gesture);
  if (!normalized) {
    return '';
  }
  return `시작 ${formatDragReplayPercent(normalized.startXRatio)}, ${formatDragReplayPercent(normalized.startYRatio)} -> 끝 ${formatDragReplayPercent(normalized.endXRatio)}, ${formatDragReplayPercent(normalized.endYRatio)} / ${normalized.durationMs}ms`;
}

function setDragReplayInputValues(profileKey, gesture) {
  const normalized = normalizeDragReplayGesture(gesture);
  const controls = getDragReplayControls(profileKey);
  const inputMap = [
    [controls.inputDragStartXPercent, normalized?.startXRatio],
    [controls.inputDragStartYPercent, normalized?.startYRatio],
    [controls.inputDragEndXPercent, normalized?.endXRatio],
    [controls.inputDragEndYPercent, normalized?.endYRatio]
  ];
  const isRecordingThisProfile = state.dragRecordInProgress && state.dragRecordProfile === profileKey;

  inputMap.forEach(([input, value]) => {
    if (!input) {
      return;
    }
    input.value = normalized ? ratioToPercentInputValue(value) : '';
    input.disabled = isRecordingThisProfile || !normalized;
  });

  if (controls.inputDragDurationMs) {
    controls.inputDragDurationMs.value = normalized ? String(normalized.durationMs) : '';
    controls.inputDragDurationMs.disabled = isRecordingThisProfile || !normalized;
  }
}

function readDragReplayGestureFromInputs(profileKey) {
  const controls = getDragReplayControls(profileKey);
  const startXRatio = ratioFromPercentInput(controls.inputDragStartXPercent);
  const startYRatio = ratioFromPercentInput(controls.inputDragStartYPercent);
  const endXRatio = ratioFromPercentInput(controls.inputDragEndXPercent);
  const endYRatio = ratioFromPercentInput(controls.inputDragEndYPercent);
  const durationMs = Number.parseInt(controls.inputDragDurationMs?.value, 10);
  return normalizeDragReplayGesture({
    startXRatio,
    startYRatio,
    endXRatio,
    endYRatio,
    durationMs
  });
}

async function updateDragReplayGestureFromInputs(profileKey) {
  if (state.dragRecordInProgress) {
    return;
  }

  const gesture = readDragReplayGestureFromInputs(profileKey);
  if (!gesture) {
    renderDragReplayStatus('드래그 위치가 올바르지 않습니다. 저장된 값을 확인하세요.', profileKey);
    return;
  }

  setDraftDragReplaySettings({ gesture }, profileKey);
  renderDragReplayStatus('', profileKey);
  await syncDraftState();
}

function getDragReplayProfileStatusText(profileKey, profile, message = '') {
  if (message) {
    return message;
  }
  if (state.dragRecordInProgress && state.dragRecordProfile === profileKey) {
    return '드래그 녹화 중: 웹 화면에서 원하는 만큼 드래그하세요.';
  }
  if (profile?.gesture) {
    return `드래그 보정 저장됨: ${formatDragReplayGesture(profile.gesture)}`;
  }
  return '드래그 보정: 기본값 사용 중';
}

function renderDragReplayStatus(message = '', messageProfileKey = getActiveDragReplayProfileKey()) {
  const settings = getDraftDragReplaySettings();
  if (els.checkDragReplayEnabled) {
    els.checkDragReplayEnabled.checked = settings.enabled;
  }
  const activeProfileKey = getActiveDragReplayProfileKey();

  DRAG_REPLAY_PROFILE_KEYS.forEach((profileKey) => {
    const profile = settings.profiles?.[profileKey] || getDraftDragReplayProfile(profileKey);
    const controls = getDragReplayControls(profileKey);
    const isActive = profileKey === activeProfileKey;
    const isRecordingThisProfile = state.dragRecordInProgress && state.dragRecordProfile === profileKey;
    setDragReplayInputValues(profileKey, profile.gesture);

    controls.panel?.classList.toggle('active', isActive);
    if (controls.btnStartDragRecord) {
      controls.btnStartDragRecord.disabled = state.dragRecordInProgress || !isActive;
      controls.btnStartDragRecord.title = isActive
        ? ''
        : '현재 화면 상태와 같은 보정값만 녹화할 수 있습니다.';
    }
    if (controls.btnClearDragRecord) {
      controls.btnClearDragRecord.disabled = isRecordingThisProfile;
    }
    if (controls.btnSaveDragReplayDefault) {
      controls.btnSaveDragReplayDefault.disabled = isRecordingThisProfile || !profile.gesture;
    }
    if (controls.defaultHelp) {
      const defaultText = `${DRAG_REPLAY_PROFILE_LABELS[profileKey]} 기본값: ${formatDragReplayGesture(profile.defaultGesture)}`;
      setHelpTooltipText(controls.defaultHelp, defaultText);
    }
    if (controls.dragReplayStatus) {
      controls.dragReplayStatus.textContent = getDragReplayProfileStatusText(
        profileKey,
        profile,
        profileKey === messageProfileKey ? message : ''
      );
    }
  });
}

async function startDragReplayRecording(profileKey = getActiveDragReplayProfileKey()) {
  if (!els.browserView || typeof els.browserView.executeJavaScript !== 'function') {
    renderDragReplayStatus('드래그 녹화 실패: 웹 화면이 아직 준비되지 않았습니다.', profileKey);
    return;
  }
  if (state.dragRecordInProgress) {
    return;
  }
  if (profileKey !== getActiveDragReplayProfileKey()) {
    renderDragReplayStatus('현재 화면 상태와 같은 보정값만 녹화할 수 있습니다.', profileKey);
    return;
  }

  state.dragRecordInProgress = true;
  state.dragRecordProfile = profileKey;
  state.dragRecordRequestId += 1;
  const requestId = state.dragRecordRequestId;
  setDraftDragReplaySettings({ gesture: getDraftDragReplayProfile(profileKey).gesture || getDraftDragReplayDefaultGesture(profileKey) }, profileKey);
  renderDragReplayStatus('', profileKey);

  const script = `
    (() => {
      if (window.__dashboardDragReplayRecorder && typeof window.__dashboardDragReplayRecorder.cancel === 'function') {
        window.__dashboardDragReplayRecorder.cancel();
      }

      return new Promise((resolve) => {
        let start = null;
        let done = false;
        const getSize = () => ({
          width: Math.max(1, window.innerWidth || document.documentElement.clientWidth || document.body?.clientWidth || 1),
          height: Math.max(1, window.innerHeight || document.documentElement.clientHeight || document.body?.clientHeight || 1)
        });
        const clamp = (value, max) => Math.min(Math.max(0, value), Math.max(0, max));
        const getPoint = (event) => {
          const size = getSize();
          return {
            x: clamp(Number(event.clientX) || 0, size.width),
            y: clamp(Number(event.clientY) || 0, size.height),
            size
          };
        };
        const cleanup = () => {
          document.removeEventListener('mousedown', onMouseDown, true);
          document.removeEventListener('mouseup', onMouseUp, true);
          window.removeEventListener('keydown', onKeyDown, true);
          if (window.__dashboardDragReplayRecorder === recorder) {
            delete window.__dashboardDragReplayRecorder;
          }
        };
        const finish = (payload) => {
          if (done) {
            return;
          }
          done = true;
          cleanup();
          resolve(payload);
        };
        const onMouseDown = (event) => {
          if (event.button !== undefined && event.button !== 0) {
            return;
          }
          const point = getPoint(event);
          start = {
            x: point.x,
            y: point.y,
            at: Date.now()
          };
        };
        const onMouseUp = (event) => {
          if (!start) {
            return;
          }
          const point = getPoint(event);
          finish({
            ok: true,
            gesture: {
              startXRatio: start.x / point.size.width,
              startYRatio: start.y / point.size.height,
              endXRatio: point.x / point.size.width,
              endYRatio: point.y / point.size.height,
              durationMs: Math.max(120, Date.now() - start.at)
            }
          });
        };
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            finish({ ok: false, cancelled: true });
          }
        };
        const recorder = {
          cancel: () => finish({ ok: false, cancelled: true })
        };

        window.__dashboardDragReplayRecorder = recorder;
        document.addEventListener('mousedown', onMouseDown, true);
        document.addEventListener('mouseup', onMouseUp, true);
        window.addEventListener('keydown', onKeyDown, true);
      });
    })();
  `;

  try {
    const result = await els.browserView.executeJavaScript(script, false);
    if (requestId !== state.dragRecordRequestId) {
      return;
    }

    if (result?.ok) {
      const gesture = normalizeDragReplayGesture(result.gesture);
      if (gesture) {
        setDraftDragReplaySettings({ gesture }, profileKey);
        state.dragRecordInProgress = false;
        state.dragRecordProfile = null;
        renderDragReplayStatus('', profileKey);
        showStatusOverride(`${DRAG_REPLAY_PROFILE_LABELS[profileKey]} 드래그 녹화 저장`);
        await syncDraftState();
        return;
      }
    }

    state.dragRecordInProgress = false;
    state.dragRecordProfile = null;
    renderDragReplayStatus(result?.cancelled ? '드래그 녹화를 중단했습니다.' : '드래그 녹화 실패: 다시 시도하세요.', profileKey);
  } catch (err) {
    if (requestId !== state.dragRecordRequestId) {
      return;
    }
    state.dragRecordInProgress = false;
    state.dragRecordProfile = null;
    renderDragReplayStatus('드래그 녹화 실패: 웹 화면에서 스크립트를 실행하지 못했습니다.', profileKey);
    console.warn('Drag replay recording failed:', err);
  }
}

async function stopDragReplayRecording(message = '드래그 녹화를 중단했습니다.') {
  if (!state.dragRecordInProgress) {
    return;
  }

  state.dragRecordRequestId += 1;
  const profileKey = state.dragRecordProfile || getActiveDragReplayProfileKey();
  state.dragRecordInProgress = false;
  state.dragRecordProfile = null;
  renderDragReplayStatus(message, profileKey);
  try {
    await els.browserView?.executeJavaScript?.(`
      (() => {
        if (window.__dashboardDragReplayRecorder && typeof window.__dashboardDragReplayRecorder.cancel === 'function') {
          window.__dashboardDragReplayRecorder.cancel();
          return true;
        }
        return false;
      })();
    `, false);
  } catch (_) {
    // The webview may have navigated while recording.
  }
}

async function getWebviewViewportSize() {
  if (!els.browserView || typeof els.browserView.executeJavaScript !== 'function') {
    return null;
  }

  try {
    const size = await els.browserView.executeJavaScript(`
      (() => ({
        width: window.innerWidth || document.documentElement.clientWidth || document.body?.clientWidth || 0,
        height: window.innerHeight || document.documentElement.clientHeight || document.body?.clientHeight || 0
      }))();
    `, false);
    const width = Number(size?.width);
    const height = Number(size?.height);
    if (Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0) {
      return { width, height };
    }
  } catch (_) {
    // Fallback to the host element bounds below.
  }

  return null;
}

function getBrowserLayoutSignature() {
  const rect = els.browserView?.getBoundingClientRect?.();
  if (!rect || rect.width <= 0 || rect.height <= 0) {
    return null;
  }
  return {
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    noticePanelHidden: state.noticePanelHidden
  };
}

async function waitForStableBrowserLayout(timeoutMs = LINE4_LAYOUT_STABLE_TIMEOUT_MS) {
  const startedAt = Date.now();
  let previousSignature = null;
  let stableSamples = 0;
  let latestSignature = null;

  while (Date.now() - startedAt < timeoutMs) {
    latestSignature = getBrowserLayoutSignature();
    const unchanged = latestSignature
      && previousSignature
      && latestSignature.width === previousSignature.width
      && latestSignature.height === previousSignature.height
      && latestSignature.noticePanelHidden === previousSignature.noticePanelHidden;
    stableSamples = unchanged ? stableSamples + 1 : 0;
    if (stableSamples >= 2) {
      return { stable: true, signature: latestSignature };
    }
    previousSignature = latestSignature;
    await delay(350);
  }

  return { stable: false, signature: latestSignature };
}

function gestureToViewportPoints(gesture, viewport) {
  const width = Math.max(2, Number(viewport?.width) || 2);
  const height = Math.max(2, Number(viewport?.height) || 2);
  const normalized = normalizeDragReplayGesture(gesture);
  if (!normalized) {
    return null;
  }
  const clampX = (value) => Math.min(width - 1, Math.max(1, Math.round(value)));
  const clampY = (value) => Math.min(height - 1, Math.max(1, Math.round(value)));
  return {
    startX: clampX(normalized.startXRatio * width),
    startY: clampY(normalized.startYRatio * height),
    endX: clampX(normalized.endXRatio * width),
    endY: clampY(normalized.endYRatio * height),
    durationMs: normalized.durationMs
  };
}

async function sendWebviewDragInput(points) {
  if (!els.browserView || typeof els.browserView.sendInputEvent !== 'function') {
    return false;
  }
  return sendWebviewMouseDrag(
    points,
    (event) => els.browserView.sendInputEvent(event),
    delay
  );
}

async function dispatchSyntheticWebviewDrag(gesture) {
  if (!els.browserView || typeof els.browserView.executeJavaScript !== 'function') {
    return false;
  }

  const normalized = normalizeDragReplayGesture(gesture);
  if (!normalized) {
    return false;
  }
  const payload = JSON.stringify(normalized);
  const script = `
    (() => new Promise((resolve) => {
      const gesture = ${payload};
      const width = Math.max(2, window.innerWidth || document.documentElement.clientWidth || document.body?.clientWidth || 2);
      const height = Math.max(2, window.innerHeight || document.documentElement.clientHeight || document.body?.clientHeight || 2);
      const clampX = (value) => Math.min(width - 1, Math.max(1, Math.round(value)));
      const clampY = (value) => Math.min(height - 1, Math.max(1, Math.round(value)));
      const startX = clampX(gesture.startXRatio * width);
      const startY = clampY(gesture.startYRatio * height);
      const endX = clampX(gesture.endXRatio * width);
      const endY = clampY(gesture.endYRatio * height);
      const steps = Math.min(32, Math.max(4, Math.ceil(gesture.durationMs / 80)));
      const stepDelay = Math.max(20, Math.round(gesture.durationMs / steps));
      const dispatch = (name, x, y, buttons) => {
        const target = document.elementFromPoint(x, y) || document.documentElement || document.body || document;
        const common = {
          bubbles: true,
          cancelable: true,
          composed: true,
          clientX: x,
          clientY: y,
          screenX: x,
          screenY: y,
          button: 0,
          buttons,
          view: window
        };
        try {
          target.dispatchEvent(new PointerEvent(name.replace('mouse', 'pointer'), {
            ...common,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true
          }));
        } catch (_) {
          // PointerEvent is not guaranteed in every embedded page.
        }
        target.dispatchEvent(new MouseEvent(name, common));
      };

      dispatch('mousemove', startX, startY, 0);
      dispatch('mousedown', startX, startY, 1);
      let step = 0;
      const move = () => {
        step += 1;
        const ratio = step / steps;
        const x = Math.round(startX + ((endX - startX) * ratio));
        const y = Math.round(startY + ((endY - startY) * ratio));
        dispatch('mousemove', x, y, 1);
        if (step >= steps) {
          dispatch('mouseup', endX, endY, 0);
          resolve(true);
          return;
        }
        setTimeout(move, stepDelay);
      };
      setTimeout(move, stepDelay);
    }))();
  `;

  try {
    return await els.browserView.executeJavaScript(script, false);
  } catch (err) {
    console.warn('Synthetic drag replay failed:', err);
    return false;
  }
}

async function replaySmssDragIfEnabled() {
  const settings = getActiveDraftDragReplaySettings();
  if (!settings.enabled || !settings.gesture || !els.browserView || state.dragReplayInProgress) {
    return false;
  }

  state.dragReplayInProgress = true;
  let method = 'none';
  let cleanupBefore = null;
  try {
    cleanupBefore = await clearSmssFocusArtifacts();
    await delay(350);
    const viewport = await getWebviewViewportSize();
    const hostRect = els.browserView.getBoundingClientRect?.();
    const points = gestureToViewportPoints(settings.gesture, viewport || hostRect);
    if (!points) {
      return false;
    }

    try {
      const sent = await sendWebviewDragInput(points);
      if (sent) {
        method = 'webview-input';
        return true;
      }
    } catch (err) {
      console.warn('Drag replay input event failed:', err);
    }

    const syntheticSent = await dispatchSyntheticWebviewDrag(settings.gesture);
    if (syntheticSent) {
      method = 'synthetic-dom';
    }
    return syntheticSent;
  } finally {
    const cleanupAfter = await clearSmssFocusArtifacts();
    state.dragReplayInProgress = false;
    logSmssLayoutState('smss-drag-replay-cleanup', {
      method,
      cleanupBefore,
      cleanupAfter
    });
  }
}

async function activateLine4InBrowser() {
  if (!els.browserView || typeof els.browserView.executeJavaScript !== 'function') {
    return false;
  }

  const script = `
    (() => {
      const line4 = document.querySelector('.line4');
      if (line4) {
        line4.click();
        return 'clicked';
      }

      if (typeof window.lineChange === 'function') {
        window.lineChange('4');
        return 'called';
      }

      return 'missing';
    })();
  `;

  try {
    const result = await els.browserView.executeJavaScript(script, false);
    return result === 'clicked' || result === 'called';
  } catch (_) {
    return false;
  }
}

async function getSmssLine4PageState() {
  if (!els.browserView || typeof els.browserView.executeJavaScript !== 'function') {
    return null;
  }

  const script = `
    (() => {
      const selectedLine = document.querySelector('#searchLineNumCd, input[name="searchLineNumCd"]')?.value || '';
      const zoomIn = document.querySelector('#zoomIn');
      const trainMap = document.querySelector('#trainMap');
      const currentZoom = typeof currZoom === 'number' ? currZoom : null;
      const maximumZoom = typeof maxZoom === 'number' ? maxZoom : null;
      return {
        readyState: document.readyState,
        selectedLine: String(selectedLine),
        hasZoomIn: !!zoomIn,
        hasTrainMap: !!trainMap,
        currentZoom,
        maximumZoom,
        zoomInHidden: zoomIn ? getComputedStyle(zoomIn).display === 'none' : true,
        zoomInDisabled: !!zoomIn?.classList?.contains('disabled')
      };
    })();
  `;

  try {
    return await els.browserView.executeJavaScript(script, false);
  } catch (_) {
    return null;
  }
}

async function waitForSmssLine4PageReady(timeoutMs = SMSS_LOAD_TIMEOUT_MS) {
  const startedAt = Date.now();
  let snapshot = null;
  while (Date.now() - startedAt < timeoutMs) {
    snapshot = await getSmssLine4PageState();
    if (snapshot?.selectedLine === '4' && snapshot.hasZoomIn && snapshot.hasTrainMap) {
      return { ready: true, snapshot };
    }
    await delay(400);
  }
  return { ready: false, snapshot };
}

async function clickSmssZoomIn(times = 2) {
  if (!els.browserView || typeof els.browserView.executeJavaScript !== 'function') {
    return false;
  }

  const clickCount = Math.min(5, Math.max(0, Number.parseInt(times, 10) || 0));
  if (!clickCount) {
    return true;
  }

  const clickScript = `
    (() => {
      const zoomIn = document.querySelector('#zoomIn');
      const before = typeof currZoom === 'number' ? currZoom : null;
      const maximum = typeof maxZoom === 'number' ? maxZoom : null;
      const atMaximumBefore = Number.isFinite(before) && Number.isFinite(maximum) && before >= maximum;
      if (atMaximumBefore) {
        return { status: 'maximum', before, after: before, maximum };
      }
      if (!zoomIn) {
        return { status: 'missing', before, after: before, maximum };
      }
      const unavailable = zoomIn.classList.contains('disabled') || getComputedStyle(zoomIn).display === 'none';
      if (unavailable) {
        return { status: 'unavailable', before, after: before, maximum };
      }
      if (typeof zoomIn.click === 'function') {
        zoomIn.click();
      } else {
        zoomIn.dispatchEvent(new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window
        }));
      }
      const after = typeof currZoom === 'number' ? currZoom : null;
      const changed = Number.isFinite(before) && Number.isFinite(after) ? after > before : true;
      const atMaximumAfter = Number.isFinite(after) && Number.isFinite(maximum) && after >= maximum;
      return {
        status: changed || atMaximumAfter ? 'applied' : 'unchanged',
        before,
        after,
        maximum,
        atMaximumAfter
      };
    })();
  `;

  let appliedClicks = 0;
  for (let clickIndex = 1; clickIndex <= clickCount; clickIndex += 1) {
    let applied = false;
    for (let attempt = 1; attempt <= LINE4_ZOOM_CLICK_RETRY_LIMIT; attempt += 1) {
      let result = null;
      try {
        result = await els.browserView.executeJavaScript(clickScript, false);
      } catch (err) {
        result = { status: 'execution-failed', error: err?.message || String(err) };
      }
      logSmssLayoutState('line4-zoom-attempt', {
        clickIndex,
        attempt,
        result
      });
      if (result?.status === 'maximum') {
        return true;
      }
      if (result?.status === 'applied') {
        appliedClicks += 1;
        applied = true;
        break;
      }
      await delay(LINE4_ZOOM_CLICK_RETRY_DELAY_MS);
    }
    if (!applied) {
      return false;
    }
    if (clickIndex < clickCount) {
      await delay(LINE4_ZOOM_CLICK_INTERVAL_MS);
    }
  }

  const finalState = await getSmssLine4PageState();
  logSmssLayoutState('line4-zoom-complete', { appliedClicks, finalState });
  return appliedClicks === clickCount
    && (!Number.isFinite(finalState?.maximumZoom) || finalState.currentZoom >= finalState.maximumZoom);
}

function isBrowserViewLoading() {
  try {
    return typeof els.browserView?.isLoading === 'function' ? els.browserView.isLoading() : false;
  } catch (_) {
    return false;
  }
}

function waitForBrowserLoadComplete(timeoutMs = SMSS_LOAD_TIMEOUT_MS, { allowIdle = true } = {}) {
  if (!els.browserView) {
    return Promise.resolve({ status: 'missing' });
  }

  return new Promise((resolve) => {
    let settled = false;
    let idleTimer = null;
    let timeoutTimer = null;

    const cleanup = () => {
      clearTimeout(idleTimer);
      clearTimeout(timeoutTimer);
      els.browserView.removeEventListener('did-finish-load', onFinished);
      els.browserView.removeEventListener('did-stop-loading', onStopped);
      els.browserView.removeEventListener('did-fail-load', onFailed);
    };
    const settle = (status, event = null) => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      resolve({ status, event });
    };
    const onFinished = (event) => settle('finished', event);
    const onStopped = (event) => settle('stopped', event);
    const onFailed = (event) => {
      if (event?.isMainFrame === false) {
        return;
      }
      settle(event?.errorCode === -3 ? 'aborted' : 'failed', event);
    };

    els.browserView.addEventListener('did-finish-load', onFinished);
    els.browserView.addEventListener('did-stop-loading', onStopped);
    els.browserView.addEventListener('did-fail-load', onFailed);

    if (allowIdle) {
      idleTimer = setTimeout(() => {
        if (!isBrowserViewLoading()) {
          settle('idle');
        }
      }, 250);
    }
    timeoutTimer = setTimeout(() => settle('timeout'), timeoutMs);
  });
}

function getLine4RefreshTargetUrl() {
  const configuredUrl = normalizeUrl(state.draftConfig?.browser?.url || SEOUL_METRO_TRAIN_INFO_URL);
  if (isSeoulMetroTrainInfoUrl(configuredUrl)) {
    return configuredUrl;
  }

  const currentUrl = normalizeUrl(getBrowserViewCurrentUrl() || '');
  if (isSeoulMetroTrainInfoUrl(currentUrl)) {
    return currentUrl;
  }

  return SEOUL_METRO_TRAIN_INFO_URL;
}

async function navigateBrowserForLine4(targetUrl, { reloadIfCurrent = true } = {}) {
  const currentUrl = normalizeUrl(getBrowserViewCurrentUrl() || 'about:blank');
  let waitForLoad = null;
  let navigationRequested = false;

  try {
    if (currentUrl !== targetUrl) {
      if (typeof els.browserView.loadURL === 'function') {
        waitForLoad = waitForBrowserLoadComplete(SMSS_LOAD_TIMEOUT_MS, { allowIdle: false });
        const loadPromise = els.browserView.loadURL(targetUrl);
        navigationRequested = true;
        if (loadPromise && typeof loadPromise.catch === 'function') {
          loadPromise.catch((err) => {
            if (err?.code !== 'ERR_ABORTED') {
              console.warn('Webview refresh failed:', err);
            }
          });
        }
      } else {
        waitForLoad = waitForBrowserLoadComplete(SMSS_LOAD_TIMEOUT_MS, { allowIdle: false });
        els.browserView.setAttribute('src', targetUrl);
        navigationRequested = true;
      }
    } else if (reloadIfCurrent && typeof els.browserView.reloadIgnoringCache === 'function') {
      waitForLoad = waitForBrowserLoadComplete(SMSS_LOAD_TIMEOUT_MS, { allowIdle: false });
      els.browserView.reloadIgnoringCache();
      navigationRequested = true;
    } else if (reloadIfCurrent && typeof els.browserView.reload === 'function') {
      waitForLoad = waitForBrowserLoadComplete(SMSS_LOAD_TIMEOUT_MS, { allowIdle: false });
      els.browserView.reload();
      navigationRequested = true;
    } else if (reloadIfCurrent && typeof els.browserView.loadURL === 'function') {
      waitForLoad = waitForBrowserLoadComplete(SMSS_LOAD_TIMEOUT_MS, { allowIdle: false });
      const loadPromise = els.browserView.loadURL(targetUrl);
      navigationRequested = true;
      if (loadPromise && typeof loadPromise.catch === 'function') {
        loadPromise.catch((err) => {
          if (err?.code !== 'ERR_ABORTED') {
            console.warn('Webview refresh failed:', err);
          }
        });
      }
    }

    const loadResult = navigationRequested
      ? await waitForLoad
      : { status: 'idle' };
    logSmssLayoutState('line4-load-complete', { url: targetUrl, loadStatus: loadResult.status });
    return loadResult.status !== 'timeout' && loadResult.status !== 'failed';
  } catch (err) {
    console.warn('Webview refresh failed:', err);
    return false;
  }
}

async function getDragReplayVerificationSnapshot() {
  const settings = getActiveDraftDragReplaySettings();
  if (!settings.enabled || !settings.gesture || !els.browserView) {
    return {
      enabled: !!settings.enabled,
      hasGesture: !!settings.gesture,
      profileKey: settings.profileKey,
      gesture: settings.gesture || null,
      viewport: null,
      points: null
    };
  }

  const viewport = await getWebviewViewportSize();
  const hostRect = els.browserView.getBoundingClientRect?.();
  const points = gestureToViewportPoints(settings.gesture, viewport || hostRect);
  return {
    enabled: true,
    hasGesture: true,
    profileKey: settings.profileKey,
    gesture: settings.gesture,
    viewport: viewport || (hostRect ? {
      width: Math.round(hostRect.width),
      height: Math.round(hostRect.height)
    } : null),
    points
  };
}

async function runLine4DisplaySequence(reason = 'manual') {
  if (!els.browserView || !state.autoLine4TargetUrl || state.line4SequenceInProgress) {
    logSmssLayoutState('line4-sequence-skipped', {
      reason,
      sequenceInProgress: state.line4SequenceInProgress
    });
    return false;
  }

  const runId = state.line4SequenceRunId + 1;
  state.line4SequenceRunId = runId;
  state.line4SequenceInProgress = true;
  logSmssLayoutState('line4-sequence-start', { reason, url: state.autoLine4TargetUrl });

  try {
    suppressInPagePopups();
    applyBrowserZoom();

    let activated = false;
    for (let attempt = 1; attempt <= LINE4_ACTIVATION_RETRY_LIMIT; attempt += 1) {
      if (runId !== state.line4SequenceRunId) {
        return false;
      }
      activated = await activateLine4InBrowser();
      logSmssLayoutState('line4-activate-attempt', {
        reason,
        attempt,
        activated
      });
      if (activated) {
        break;
      }
      await delay(LINE4_ACTIVATION_RETRY_DELAY_MS);
    }

    if (!activated) {
      state.autoLine4Triggered = false;
      logSmssLayoutState('line4-sequence-failed', { reason, stage: 'activate-line4' });
      return false;
    }

    const pageReadiness = await waitForSmssLine4PageReady();
    if (!pageReadiness.ready) {
      state.autoLine4Triggered = false;
      logSmssLayoutState('line4-sequence-failed', {
        reason,
        stage: 'wait-line4-page-ready',
        pageReadiness
      });
      return false;
    }

    const layoutReadiness = await waitForStableBrowserLayout();
    if (!layoutReadiness.stable) {
      state.autoLine4Triggered = false;
      logSmssLayoutState('line4-sequence-failed', {
        reason,
        stage: 'wait-layout-stable',
        layoutReadiness
      });
      return false;
    }

    await delay(LINE4_PAGE_SETTLE_DELAY_MS);
    const settledLayoutSignature = getBrowserLayoutSignature();
    const layoutChangedWhileSettling = !settledLayoutSignature
      || settledLayoutSignature.width !== layoutReadiness.signature?.width
      || settledLayoutSignature.height !== layoutReadiness.signature?.height
      || settledLayoutSignature.noticePanelHidden !== layoutReadiness.signature?.noticePanelHidden;
    if (layoutChangedWhileSettling) {
      state.autoLine4Triggered = false;
      logSmssLayoutState('line4-sequence-failed', {
        reason,
        stage: 'layout-changed-while-settling',
        layoutReadiness,
        settledLayoutSignature
      });
      return false;
    }
    applyBrowserZoom();

    const zoomInClicks = state.pendingLine4ZoomInClicks || LINE4_IN_PAGE_ZOOM_CLICKS;
    state.pendingLine4ZoomInClicks = 0;
    const inPageZoomApplied = zoomInClicks > 0
      ? await clickSmssZoomIn(zoomInClicks)
      : true;

    await delay(LINE4_ZOOM_CLICK_INTERVAL_MS);
    const dragSnapshot = await getDragReplayVerificationSnapshot();
    const dragApplied = dragSnapshot.enabled && dragSnapshot.hasGesture
      ? await replaySmssDragIfEnabled()
      : true;
    await clearSmssFocusArtifacts();

    const completed = activated && inPageZoomApplied && dragApplied;
    state.autoLine4Triggered = completed;
    logSmssLayoutState(completed ? 'line4-sequence-complete' : 'line4-sequence-incomplete', {
      reason,
      activated,
      browserZoomPercent: normalizeZoomPercent(state.draftConfig?.browser?.zoomPercent),
      inPageZoomClicks: zoomInClicks,
      inPageZoomApplied,
      dragApplied,
      dragSnapshot,
      pageReadiness,
      layoutReadiness,
      noticeMode: state.noticePanelHidden ? 'hidden' : 'visible'
    });
    return completed;
  } finally {
    if (runId === state.line4SequenceRunId) {
      state.line4SequenceInProgress = false;
    }
  }
}

async function runLine4DisplaySequenceWithRetries(reason, retryLimit = LINE4_SEQUENCE_RETRY_LIMIT) {
  for (let attempt = 1; attempt <= retryLimit; attempt += 1) {
    let completed = false;
    let error = null;
    try {
      completed = await runLine4DisplaySequence(reason);
    } catch (err) {
      error = err?.message || String(err);
      console.warn('Line 4 display sequence failed:', err);
    }
    logSmssLayoutState('line4-sequence-result', {
      reason,
      attempt,
      retryLimit,
      completed,
      error
    });
    if (completed) {
      return true;
    }
    if (attempt < retryLimit) {
      await delay(LINE4_SEQUENCE_RETRY_DELAY_MS * attempt);
    }
  }
  return false;
}

async function waitForLine4AutomationIdle(timeoutMs = LINE4_AUTOMATION_IDLE_TIMEOUT_MS) {
  const startedAt = Date.now();
  while (state.line4SequenceInProgress || state.dragReplayInProgress) {
    if (Date.now() - startedAt >= timeoutMs) {
      return false;
    }
    await delay(250);
  }
  return true;
}

async function refreshBrowserAndActivateLine4(reason = 'manual-refresh') {
  if (!els.browserView) {
    return false;
  }
  if (state.line4RefreshPromise) {
    logSmssLayoutState('line4-refresh-joined', {
      reason,
      activeRefresh: true
    });
    return state.line4RefreshPromise;
  }

  const operation = (async () => {
    state.line4RefreshInProgress = true;
    const idle = await waitForLine4AutomationIdle();
    if (!idle) {
      logSmssLayoutState('line4-refresh-deferred-timeout', {
        reason,
        sequenceInProgress: state.line4SequenceInProgress,
        dragReplayInProgress: state.dragReplayInProgress
      });
      return false;
    }

    const targetUrl = getLine4RefreshTargetUrl();
    resetAutoLine4Activation(targetUrl);
    state.browserRequestedUrl = targetUrl;
    logSmssLayoutState('line4-refresh-request', { reason, url: targetUrl });

    const loadCompleted = await navigateBrowserForLine4(targetUrl, { reloadIfCurrent: true });
    logSmssLayoutState('line4-refresh-navigation-result', { reason, url: targetUrl, loadCompleted });
    await delay(LINE4_PAGE_SETTLE_DELAY_MS);
    return runLine4DisplaySequenceWithRetries(reason);
  })();

  state.line4RefreshPromise = operation;
  try {
    return await operation;
  } finally {
    if (state.line4RefreshPromise === operation) {
      state.line4RefreshPromise = null;
    }
    state.line4RefreshInProgress = false;
  }
}

async function correctLine4AfterStationSave(reason = 'station-required-save') {
  if (!els.browserView || state.autoLine4Triggered || state.line4RefreshInProgress || state.line4SequenceInProgress || state.dragReplayInProgress) {
    return false;
  }

  const targetUrl = getLine4RefreshTargetUrl();
  resetAutoLine4Activation(targetUrl);
  state.browserRequestedUrl = targetUrl;
  markSmssPostWatchdogBaseline();
  logSmssLayoutState('line4-station-save-correction', { reason, url: targetUrl });

  const currentUrl = normalizeUrl(getBrowserViewCurrentUrl() || 'about:blank');
  if (!isSeoulMetroTrainInfoUrl(currentUrl)) {
    await navigateBrowserForLine4(targetUrl, { reloadIfCurrent: false });
  }
  return runLine4DisplaySequenceWithRetries(reason);
}

function scheduleTrainInfoCorrectionAfterStationSave(reason = 'station-required-save') {
  clearTimeout(state.stationSaveTrainInfoCorrectionTimer);
  state.stationSaveTrainInfoCorrectionTimer = setTimeout(() => {
    state.stationSaveTrainInfoCorrectionTimer = null;
    if (state.stationRequirementActive) {
      return;
    }
    if (state.autoLine4Triggered) {
      return;
    }
    if (state.line4RefreshInProgress || state.line4SequenceInProgress || state.dragReplayInProgress) {
      scheduleTrainInfoCorrectionAfterStationSave(reason);
      return;
    }
    correctLine4AfterStationSave(reason).catch((err) => {
      console.warn('Train info correction after station save failed:', err);
    });
  }, 1200);
}

function scheduleAutoActivateLine4(delay = 700) {
  if (!state.autoLine4TargetUrl || state.autoLine4Triggered) {
    return;
  }

  clearAutoLine4Timer();
  state.autoLine4Timer = setTimeout(async () => {
    state.autoLine4Timer = null;
    if (!state.autoLine4TargetUrl || state.autoLine4Triggered) {
      return;
    }
    if (state.line4RefreshInProgress || state.line4SequenceInProgress || state.dragReplayInProgress) {
      logSmssLayoutState('line4-auto-load-deferred', {
        refreshInProgress: state.line4RefreshInProgress,
        sequenceInProgress: state.line4SequenceInProgress,
        dragReplayInProgress: state.dragReplayInProgress
      });
      scheduleAutoActivateLine4(1000);
      return;
    }

    state.autoLine4Attempts += 1;
    const completed = await runLine4DisplaySequence('auto-load');
    if (completed) {
      clearAutoLine4Timer();
      return;
    }

    if (state.autoLine4Attempts < 8) {
      scheduleAutoActivateLine4(650);
    }
  }, delay);
}

function applySidebarWidth(width) {
  const safeWidth = clampSidebarWidth(width);
  state.draftConfig.sidebar = {
    ...(state.draftConfig.sidebar || {}),
    width: safeWidth
  };
  document.documentElement.style.setProperty('--sidebar-width', `${safeWidth}px`);
  if (els.inputSidebarWidth) {
    els.inputSidebarWidth.value = safeWidth;
  }
  scheduleSidebarFit();
}

function fitSidebarToViewport() {
  const sidebar = els.fullscreenSidebar;
  const stack = els.sidebarWidgetStack;
  if (!sidebar || !stack) {
    return;
  }

  stack.style.setProperty('--sidebar-fit-scale', '1');
  stack.style.width = '100%';
  stack.style.height = 'auto';

  if (!document.body.classList.contains('fullscreen-active') || sidebar.clientHeight <= 0) {
    stack.style.height = '100%';
    sidebar.dataset.fitScale = '1';
    sidebar.classList.remove('sidebar-fit-overflow');
    return;
  }

  const sidebarStyle = getComputedStyle(sidebar);
  const stackStyle = getComputedStyle(stack);
  const availableHeight = Math.max(
    1,
    sidebar.clientHeight
      - (Number.parseFloat(sidebarStyle.paddingTop) || 0)
      - (Number.parseFloat(sidebarStyle.paddingBottom) || 0)
  );
  const visibleChildren = Array.from(stack.children).filter((element) => {
    const style = getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
  const gap = Number.parseFloat(stackStyle.rowGap || stackStyle.gap) || 0;
  const requiredHeight = visibleChildren.reduce((total, element) => total + element.offsetHeight, 0)
    + Math.max(0, visibleChildren.length - 1) * gap;
  const naturalStackWidth = Math.max(1, stack.clientWidth);
  const minimumLayoutWidth = 300;
  const heightFit = requiredHeight > availableHeight ? availableHeight / requiredHeight : 1;
  const widthFit = naturalStackWidth < minimumLayoutWidth ? naturalStackWidth / minimumLayoutWidth : 1;
  const fitScale = Math.max(0.5, Math.min(1, heightFit, widthFit));

  stack.style.width = `${100 / fitScale}%`;
  stack.style.height = fitScale < 1 ? `${availableHeight / fitScale}px` : '100%';
  stack.style.setProperty('--sidebar-fit-scale', fitScale.toFixed(4));
  sidebar.dataset.fitScale = fitScale.toFixed(4);
  sidebar.classList.toggle('sidebar-fit-overflow', requiredHeight * fitScale > availableHeight + 1);
}

function scheduleSidebarFit() {
  if (state.sidebarFitRaf) {
    cancelAnimationFrame(state.sidebarFitRaf);
  }
  state.sidebarFitRaf = requestAnimationFrame(() => {
    state.sidebarFitRaf = null;
    fitSidebarToViewport();
  });
}

function bindSidebarFitMonitoring() {
  if (!els.fullscreenSidebar || !els.sidebarWidgetStack) {
    return;
  }
  state.sidebarFitResizeObserver?.disconnect();
  state.sidebarFitMutationObserver?.disconnect();
  if (typeof ResizeObserver === 'function') {
    state.sidebarFitResizeObserver = new ResizeObserver(scheduleSidebarFit);
    state.sidebarFitResizeObserver.observe(els.fullscreenSidebar);
  }
  if (typeof MutationObserver === 'function') {
    state.sidebarFitMutationObserver = new MutationObserver((records) => {
      if (records.some((record) => record.target !== els.sidebarWidgetStack)) {
        scheduleSidebarFit();
      }
    });
    state.sidebarFitMutationObserver.observe(els.sidebarWidgetStack, {
      attributes: true,
      childList: true,
      characterData: true,
      subtree: true,
      attributeFilter: ['class', 'src', 'style']
    });
  }
  els.sidebarLogoImage?.addEventListener('load', scheduleSidebarFit);
  els.sidebarLogoImage?.addEventListener('error', scheduleSidebarFit);
  window.addEventListener('resize', scheduleSidebarFit);
  scheduleSidebarFit();
}

function applySidebarLogo() {
  if (!els.sidebarLogoImage) {
    return;
  }

  const logoPath = normalizeLogoPath(state.draftConfig?.sidebar?.logoPath);
  const logoSrc = logoPathToSrc(logoPath);
  els.sidebarLogoImage.style.display = '';
  els.sidebarLogoImage.src = logoSrc;
  if (els.inputLogoPath) {
    els.inputLogoPath.value = logoPath;
  }
  scheduleSidebarFit();
}

function updatePopupModeVisibility() {
  const blockPopups = els.checkBlockPopups ? els.checkBlockPopups.checked : state.draftConfig?.browser?.popupMode === 'block';
  els.popupModeDetail?.classList.toggle('hidden', blockPopups);
  if (els.selectPopupMode) {
    els.selectPopupMode.disabled = blockPopups;
  }
}

function getSidebarWidgetElement(widgetId) {
  return els.fullscreenSidebar?.querySelector(`[data-sidebar-widget="${widgetId}"]`) || null;
}

function ensureSidebarWidgetStructure() {
  if (!els.fullscreenSidebar) {
    return;
  }

  const logo = els.fullscreenSidebar.querySelector('.sidebar-logo-slot');
  if (logo) {
    logo.id = 'sidebarLogoWidget';
    logo.dataset.sidebarWidget = 'logo';
  }

  const timeCard = els.sidebarDate?.closest('.sidebar-time-card');
  if (timeCard) {
    timeCard.id = 'datetimeWidget';
    timeCard.dataset.sidebarWidget = 'datetime';
  }

  if (els.nextTrainWidget) {
    els.nextTrainWidget.dataset.sidebarWidget = 'trainSchedule';
  }

  if (els.solarTermWidget) {
    els.solarTermWidget.dataset.sidebarWidget = 'solarTerm';
  }

  if (els.multiInfoWidget) {
    els.multiInfoWidget.dataset.sidebarWidget = 'multiInfo';
  }

  if (els.dailyAdviceWidget) {
    els.dailyAdviceWidget.dataset.sidebarWidget = 'dailyAdvice';
  }

  const weatherCard = els.fullscreenSidebar.querySelector('.weather-main-card');
  if (weatherCard) {
    weatherCard.id = 'weatherWidget';
    weatherCard.dataset.sidebarWidget = 'weather';
  }

  if (els.sidebarStationName && !document.getElementById('stationWidget')) {
    const stationWidget = document.createElement('div');
    stationWidget.id = 'stationWidget';
    stationWidget.className = 'sidebar-widget sidebar-station-card';
    stationWidget.dataset.sidebarWidget = 'station';
    stationWidget.append(els.sidebarStationName);
    if (timeCard) {
      (els.sidebarWidgetStack || timeCard.parentElement).insertBefore(stationWidget, timeCard);
    } else {
      (els.sidebarWidgetStack || els.fullscreenSidebar).append(stationWidget);
    }
  }
}

function applySidebarWidgets() {
  if (!els.fullscreenSidebar) {
    return;
  }

  ensureSidebarWidgetStructure();
  if (!state.draftConfig) {
    return;
  }
  const widgets = normalizeSidebarWidgets(state.draftConfig?.sidebar?.widgets);
  state.draftConfig.sidebar = {
    ...(state.draftConfig.sidebar || {}),
    widgets
  };

  const resizer = els.sidebarResizer;
  widgets.forEach((widget) => {
    const element = getSidebarWidgetElement(widget.id);
    if (!element) {
      return;
    }
    element.classList.toggle('widget-disabled', widget.visible === false);
    element.classList.toggle('widget-runtime-hidden', isSidebarWidgetRuntimeHidden(widget.id));
    (els.sidebarWidgetStack || els.fullscreenSidebar).append(element);
  });

  if (resizer) {
    els.fullscreenSidebar.append(resizer);
  }
  scheduleSidebarFit();
}

function createSidebarWidgetCheckbox(widgetId, text) {
  const label = document.createElement('label');
  label.className = 'checkbox-row';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.dataset.sidebarWidgetCheckbox = widgetId;

  const span = document.createElement('span');
  span.textContent = text;

  label.append(checkbox, span);
  els.sidebarWidgetCheckboxes.set(widgetId, checkbox);
  return label;
}

function createSettingsSection(titleText) {
  const section = document.createElement('section');
  section.className = 'settings-section';
  const title = document.createElement('h3');
  title.textContent = titleText;
  section.append(title);
  return section;
}

function wrapWidgetOptions(section, widgetId) {
  if (!section || section.querySelector(`[data-widget-options="${widgetId}"]`)) {
    return null;
  }

  const options = document.createElement('div');
  options.className = 'widget-options';
  options.dataset.widgetOptions = widgetId;

  [...section.children]
    .filter((child) => child.tagName !== 'H3' && !child.classList.contains('checkbox-row'))
    .forEach((child) => options.append(child));

  section.append(options);
  return options;
}

function updateSidebarOptionVisibility() {
  if (!els.sidebarPanel) {
    return;
  }

  els.sidebarPanel.querySelectorAll('[data-widget-options]').forEach((options) => {
    const widgetId = options.dataset.widgetOptions;
    const checkbox = els.sidebarWidgetCheckboxes.get(widgetId);
    options.classList.toggle('hidden', !!checkbox && !checkbox.checked);
  });
}

function updateAdminOptionVisibility() {
  const showAdminOptions = !!state.draftConfig?.ui?.adminOptionsEnabled;
  document.querySelectorAll('.admin-only').forEach((element) => {
    element.classList.toggle('hidden', !showAdminOptions);
  });
}

function markAdminOnly(element) {
  element?.classList.add('admin-only');
  return element;
}

function setupSidebarSettingsPanel() {
  if (!els.sidebarPanel || els.sidebarPanel.dataset.widgetSettingsReady === 'true') {
    return;
  }

  const title = els.sidebarPanel.querySelector('h2');
  const firstSection = els.sidebarPanel.querySelector('.settings-section');

  const orderSection = createSettingsSection('위젯 순서');
  const orderList = document.createElement('div');
  orderList.id = 'sidebarWidgetOrderList';
  orderList.className = 'sidebar-widget-order-list';
  orderSection.append(orderList);
  const orderHint = document.createElement('p');
  orderHint.className = 'hint';
  orderHint.textContent = '왼쪽 핸들을 드래그하여 좌측 바 위젯 순서를 변경할 수 있습니다.';
  orderSection.append(orderHint);
  els.sidebarWidgetOrderList = orderList;

  const basicSection = createSettingsSection('기본 정보 설정');
  const basicGrid = document.createElement('div');
  basicGrid.className = 'form-grid';
  basicGrid.append(
    markAdminOnly(createSidebarWidgetCheckbox('logo', '로고 표시')),
    markAdminOnly(createSidebarWidgetCheckbox('station', '현재 역명 표시')),
  );
  const logoLabel = document.createElement('label');
  logoLabel.className = 'wide-field';
  logoLabel.textContent = '로고 파일 경로';
  const logoPathRow = document.createElement('div');
  logoPathRow.className = 'inline-input-row';
  const logoPathInput = document.createElement('input');
  logoPathInput.id = 'inputLogoPath';
  logoPathInput.type = 'text';
  logoPathInput.placeholder = '\\files\\logos\\ncuc_logo.png';
  const logoPickButton = document.createElement('button');
  logoPickButton.id = 'btnPickLogoFile';
  logoPickButton.type = 'button';
  logoPickButton.textContent = '찾기';
  logoPathRow.append(logoPathInput, logoPickButton);
  logoLabel.append(logoPathRow);
  basicGrid.append(markAdminOnly(logoLabel));
  els.inputLogoPath = logoPathInput;
  els.btnPickLogoFile = logoPickButton;
  const stationLabel = els.selectTrainStation?.closest('label');
  if (stationLabel) {
    basicGrid.append(stationLabel);
  }
  const widthLabel = els.inputSidebarWidth?.closest('label');
  if (widthLabel) {
    basicGrid.append(markAdminOnly(widthLabel));
  }
  basicSection.append(basicGrid);

  const datetimeSection = createSettingsSection('날짜/시간 설정');
  datetimeSection.append(createSidebarWidgetCheckbox('datetime', '날짜/시간 위젯 표시'));
  markAdminOnly(datetimeSection);

  const multiSection = createSettingsSection('멀티 위젯 설정');
  const multiToggleLabel = createSidebarWidgetCheckbox('multiInfo', '멀티 위젯 표시');
  multiToggleLabel.classList.add('wide-field');
  multiSection.append(multiToggleLabel);
  const multiOptions = document.createElement('div');
  multiOptions.className = 'widget-options';
  multiOptions.dataset.widgetOptions = 'multiInfo';
  const multiGrid = document.createElement('div');
  multiGrid.className = 'form-grid';
  const multiSolarLabel = document.createElement('label');
  multiSolarLabel.className = 'checkbox-row';
  const multiSolarCheckbox = document.createElement('input');
  multiSolarCheckbox.id = 'checkMultiSolarTerm';
  multiSolarCheckbox.type = 'checkbox';
  multiSolarLabel.append(multiSolarCheckbox, document.createElement('span'));
  multiSolarLabel.querySelector('span').textContent = '24절기 포함';
  markAdminOnly(multiSolarLabel);
  const multiAdviceLabel = document.createElement('label');
  multiAdviceLabel.className = 'checkbox-row';
  const multiAdviceCheckbox = document.createElement('input');
  multiAdviceCheckbox.id = 'checkMultiDailyAdvice';
  multiAdviceCheckbox.type = 'checkbox';
  multiAdviceLabel.append(multiAdviceCheckbox, document.createElement('span'));
  multiAdviceLabel.querySelector('span').textContent = '오늘의 한마디 포함';
  markAdminOnly(multiAdviceLabel);
  const multiTransitionLabel = document.createElement('label');
  multiTransitionLabel.textContent = '전환 효과';
  const multiTransitionSelect = document.createElement('select');
  multiTransitionSelect.id = 'selectMultiTransition';
  [
    ['fade', 'Fade'],
    ['slide', 'Slide'],
    ['none', 'None']
  ].forEach(([value, text]) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    multiTransitionSelect.append(option);
  });
  multiTransitionLabel.append(multiTransitionSelect);
  const multiIntervalLabel = document.createElement('label');
  multiIntervalLabel.textContent = '순환 시간(초)';
  const multiIntervalInput = document.createElement('input');
  multiIntervalInput.id = 'inputMultiInterval';
  multiIntervalInput.type = 'number';
  multiIntervalInput.min = '5';
  multiIntervalInput.max = '60';
  multiIntervalInput.step = '1';
  multiIntervalLabel.append(multiIntervalInput);
  multiGrid.append(multiSolarLabel, multiAdviceLabel, multiTransitionLabel, multiIntervalLabel);
  const multiNote = document.createElement('p');
  multiNote.className = 'settings-note';
  multiNote.textContent = '24절기와 오늘의 한마디를 한 칸에서 번갈아 표시합니다.';
  multiOptions.append(multiGrid, multiNote);
  multiSection.append(multiOptions);
  els.checkMultiSolarTerm = multiSolarCheckbox;
  els.checkMultiDailyAdvice = multiAdviceCheckbox;
  els.selectMultiTransition = multiTransitionSelect;
  els.inputMultiInterval = multiIntervalInput;

  const solarTermSection = createSettingsSection('24절기 설정');
  solarTermSection.append(createSidebarWidgetCheckbox('solarTerm', '24절기 위젯 표시'));
  const solarTermNote = document.createElement('p');
  solarTermNote.className = 'settings-note';
  solarTermNote.textContent = '오늘 또는 다음 24절기를 로컬 캐시 기준으로 표시합니다.';
  solarTermSection.append(solarTermNote);
  wrapWidgetOptions(solarTermSection, 'solarTerm');
  markAdminOnly(solarTermSection);

  const dailyAdviceSection = createSettingsSection('오늘의 한마디 설정');
  dailyAdviceSection.append(createSidebarWidgetCheckbox('dailyAdvice', '오늘의 한마디 위젯 표시'));
  const dailyAdviceNote = document.createElement('p');
  dailyAdviceNote.className = 'settings-note';
  dailyAdviceNote.textContent = '오늘의 한마디를 좌측 바에 독립 카드로 표시합니다.';
  dailyAdviceSection.append(dailyAdviceNote);
  wrapWidgetOptions(dailyAdviceSection, 'dailyAdvice');
  markAdminOnly(dailyAdviceSection);

  if (firstSection) {
    els.sidebarPanel.insertBefore(orderSection, firstSection);
    els.sidebarPanel.insertBefore(basicSection, firstSection);
    els.sidebarPanel.insertBefore(datetimeSection, firstSection);
    els.sidebarPanel.insertBefore(multiSection, firstSection);
    els.sidebarPanel.insertBefore(solarTermSection, firstSection);
    els.sidebarPanel.insertBefore(dailyAdviceSection, firstSection);
  } else if (title) {
    title.after(orderSection, basicSection, datetimeSection, multiSection, solarTermSection, dailyAdviceSection);
  }

  const sections = [...els.sidebarPanel.querySelectorAll('.settings-section')];
  const weatherSection = sections.find((section) => section.querySelector('#weatherSettingsStatus'));
  if (weatherSection && !weatherSection.querySelector('[data-sidebar-widget-checkbox="weather"]')) {
    weatherSection.querySelector('h3')?.after(createSidebarWidgetCheckbox('weather', '날씨 위젯 표시'));
    wrapWidgetOptions(weatherSection, 'weather');
  }
  if (weatherSection && multiSection.parentNode === els.sidebarPanel) {
    els.sidebarPanel.insertBefore(weatherSection, multiSection);
  }

  const trainSection = sections.find((section) => section.querySelector('#selectTimetableDisplayFormat'));
  if (trainSection) {
    const formGrid = trainSection.querySelector('.form-grid');
    const displayFormatLabel = els.selectTimetableDisplayFormat?.closest('label');
    if (formGrid && displayFormatLabel) {
      formGrid.prepend(displayFormatLabel);
    }
    if (!trainSection.querySelector('[data-sidebar-widget-checkbox="trainSchedule"]')) {
      trainSection.querySelector('h3')?.after(createSidebarWidgetCheckbox('trainSchedule', '열차 시간표 위젯 표시'));
    }
    wrapWidgetOptions(trainSection, 'trainSchedule');
    markAdminOnly(trainSection);
  }

  els.sidebarPanel.dataset.widgetSettingsReady = 'true';
  updateAdminOptionVisibility();
}

function collectSidebarWidgetsFromControls() {
  return normalizeSidebarWidgets(state.draftConfig?.sidebar?.widgets).map((widget) => {
    const checkbox = els.sidebarWidgetCheckboxes.get(widget.id);
    return {
      ...widget,
      visible: checkbox ? checkbox.checked : widget.visible !== false
    };
  });
}

function collectMultiWidgetSettingsFromControls() {
  const enabledItems = [];
  if (els.checkMultiSolarTerm?.checked) {
    enabledItems.push('solarTerm');
  }
  if (els.checkMultiDailyAdvice?.checked) {
    enabledItems.push('dailyAdvice');
  }

  return normalizeMultiWidgetSettings({
    enabledItems,
    transition: els.selectMultiTransition?.value,
    intervalSeconds: els.inputMultiInterval?.value
  });
}

function renderSidebarWidgetControls() {
  const widgets = normalizeSidebarWidgets(state.draftConfig?.sidebar?.widgets);
  widgets.forEach((widget) => {
    const checkbox = els.sidebarWidgetCheckboxes.get(widget.id);
    if (checkbox) {
      checkbox.checked = widget.visible !== false;
    }
  });
  updateSidebarOptionVisibility();

  if (!els.sidebarWidgetOrderList) {
    return;
  }

  els.sidebarWidgetOrderList.innerHTML = '';
  widgets
    .map((widget, index) => ({ widget, index }))
    .filter(({ widget }) => widget.visible !== false && !isSidebarWidgetRuntimeHidden(widget.id))
    .forEach(({ widget, index }) => {
    const item = document.createElement('div');
    item.className = 'sidebar-widget-order-item';
    item.draggable = true;
    item.dataset.index = String(index);
    item.innerHTML = `
      <span class="drag-handle" aria-hidden="true">≡</span>
      <span class="sidebar-widget-order-name">${widget.label}</span>
    `;

    item.addEventListener('dragstart', () => {
      state.sidebarWidgetDragIndex = Number(item.dataset.index);
      item.classList.add('dragging');
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('dragging');
      state.sidebarWidgetDragIndex = null;
    });

    item.addEventListener('dragover', (event) => {
      event.preventDefault();
    });

    item.addEventListener('drop', (event) => {
      event.preventDefault();
      const fromIndex = state.sidebarWidgetDragIndex;
      const toIndex = Number(item.dataset.index);
      if (!Number.isInteger(fromIndex) || fromIndex === toIndex) {
        return;
      }
      const list = normalizeSidebarWidgets(state.draftConfig.sidebar?.widgets);
      const [moved] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, moved);
      state.draftConfig.sidebar = {
        ...(state.draftConfig.sidebar || {}),
        widgets: list
      };
      applySidebarWidgets();
      renderSidebarWidgetControls();
      updateSidebarOptionVisibility();
      syncDraftState().catch(() => {});
    });

    els.sidebarWidgetOrderList.append(item);
  });
}

function applySettingsToForm() {
  els.inputUrl.value = state.draftConfig.browser.url;
  if (els.inputZoomPercent) {
    els.inputZoomPercent.value = normalizeZoomPercent(state.draftConfig.browser.zoomPercent);
  }
  const popupMode = state.draftConfig.browser.popupMode || defaultConfig.browser.popupMode;
  if (els.checkBlockPopups) {
    els.checkBlockPopups.checked = popupMode === 'block';
  }
  if (els.selectPopupMode) {
    els.selectPopupMode.value = popupMode === 'current' ? 'current' : 'allow';
  }
  state.draftConfig.layout = normalizeLayoutSettings(state.draftConfig.layout);
  els.selectSplitRatio.value = state.draftConfig.layout.splitRatio;
  if (els.checkHideNoticeWhenEmpty) {
    els.checkHideNoticeWhenEmpty.checked = !!state.draftConfig.layout.hideNoticeWhenEmpty;
  }
  state.draftConfig.browser.autoRefresh = getDraftTrainInfoAutoRefreshSettings();
  renderTrainInfoAutoRefreshStatus();
  state.draftConfig.browser.dragReplay = getDraftDragReplaySettings();
  renderDragReplayStatus();
  updatePopupModeVisibility();
  els.selectTransition.value = state.draftConfig.player.transition;
  els.checkAlwaysOnTop.checked = !!state.draftConfig.window.alwaysOnTop;
  els.checkPreventMin.checked = !!state.draftConfig.window.preventMinimize;
  if (els.checkAdminOptions) {
    els.checkAdminOptions.checked = !!state.draftConfig.ui?.adminOptionsEnabled;
  }
  if (els.appVersionText) {
    els.appVersionText.textContent = state.appVersion
      ? `현재 버전: v${state.appVersion}`
      : '현재 버전: 확인 중';
  }
  if (els.checkAutoStart) {
    els.checkAutoStart.checked = !!state.draftConfig.window.autoStart;
  }
  if (els.checkStartFullscreen) {
    els.checkStartFullscreen.checked = !!state.draftConfig.window.startFullscreen;
  }
  renderMaintenanceStatus();
  if (els.inputSidebarWidth) {
    els.inputSidebarWidth.min = '300';
    els.inputSidebarWidth.value = clampSidebarWidth(state.draftConfig.sidebar?.width);
  }
  if (els.inputLogoPath) {
    els.inputLogoPath.value = normalizeLogoPath(state.draftConfig.sidebar?.logoPath);
  }
  const multiWidgetSettings = normalizeMultiWidgetSettings(state.draftConfig.sidebar?.multiWidget);
  if (els.checkMultiSolarTerm) {
    els.checkMultiSolarTerm.checked = multiWidgetSettings.enabledItems.includes('solarTerm');
  }
  if (els.checkMultiDailyAdvice) {
    els.checkMultiDailyAdvice.checked = multiWidgetSettings.enabledItems.includes('dailyAdvice');
  }
  if (els.selectMultiTransition) {
    els.selectMultiTransition.value = multiWidgetSettings.transition;
  }
  if (els.inputMultiInterval) {
    els.inputMultiInterval.value = multiWidgetSettings.intervalSeconds;
  }
  const timetableSettings = normalizeTimetableSettings(state.draftConfig.sidebar?.timetable);
  if (els.selectTrainStation) {
    els.selectTrainStation.value = timetableSettings.stationCode;
  }
  if (els.selectTrainDirection) {
    els.selectTrainDirection.value = timetableSettings.direction;
  }
  if (els.selectTimetableDisplayFormat) {
    els.selectTimetableDisplayFormat.value = timetableSettings.displayFormat;
  }
  renderSidebarWidgetControls();
  applySidebarLogo();
  applySidebarWidgets();
  updateStationDisplayName();
  renderTimetableSettingsStatus();
  updateAdminOptionVisibility();
  updateStationRequirementUi();
  refreshStartupStatus().catch(() => {});

}

function renderStartupStatus(status = null) {
  if (!els.startupStatus) {
    return;
  }

  const desired = !!state.draftConfig?.window?.autoStart;
  const saved = !!state.savedConfig?.window?.autoStart;
  if (desired !== saved) {
    els.startupStatus.textContent = desired
      ? 'Windows 시작 프로그램: 저장 후 등록됩니다.'
      : 'Windows 시작 프로그램: 저장 후 해제됩니다.';
    return;
  }

  if (!status) {
    els.startupStatus.textContent = 'Windows 시작 프로그램: 상태 확인 중';
    return;
  }

  if (!status.supported) {
    els.startupStatus.textContent = status.error
      ? `Windows 시작 프로그램: 지원되지 않음 (${status.error})`
      : 'Windows 시작 프로그램: 이 운영체제에서는 지원되지 않습니다.';
    return;
  }

  if (status.timeout) {
    els.startupStatus.textContent = 'Windows 시작 프로그램: 확인 시간이 초과되었습니다. 아래 버튼으로 직접 확인해 주세요.';
    return;
  }

  if (status.error) {
    els.startupStatus.textContent = `Windows 시작 프로그램: 확인 실패 (${status.error})`;
    return;
  }

  if (status.openAtLogin) {
    els.startupStatus.textContent = 'Windows 시작 프로그램: 등록됨';
    return;
  }

  els.startupStatus.textContent = desired
    ? 'Windows 시작 프로그램: 등록 확인 필요'
    : 'Windows 시작 프로그램: 꺼짐';
}

function withTimeout(promise, timeoutMs, timeoutValue) {
  return Promise.race([
    promise,
    new Promise((resolve) => {
      setTimeout(() => resolve(timeoutValue), timeoutMs);
    })
  ]);
}

async function refreshStartupStatus() {
  if (typeof window.desktopAPI.getAutoStartStatus !== 'function') {
    renderStartupStatus({
      supported: false,
      desired: !!state.draftConfig?.window?.autoStart,
      openAtLogin: false,
      error: '상태 확인 API를 사용할 수 없습니다.'
    });
    return;
  }

  try {
    const status = await withTimeout(
      window.desktopAPI.getAutoStartStatus(),
      STARTUP_STATUS_TIMEOUT_MS,
      {
        supported: true,
        desired: !!state.draftConfig?.window?.autoStart,
        openAtLogin: false,
        timeout: true,
        error: null
      }
    );
    renderStartupStatus(status);
  } catch (err) {
    renderStartupStatus({ supported: true, desired: !!state.draftConfig?.window?.autoStart, openAtLogin: false, error: err.message });
  }
}

function clampSidebarWidth(width) {
  const numeric = Number.parseFloat(width);
  if (!Number.isFinite(numeric)) {
    return defaultConfig.sidebar.width;
  }
  return Math.min(420, Math.max(300, Math.round(numeric)));
}

function isStationSelectedInConfig(config) {
  return !!normalizeTimetableSettings(config?.sidebar?.timetable).stationCode;
}

function isRequiredStationSaved() {
  return isStationSelectedInConfig(state.savedConfig);
}

function isRequiredStationDraftSelected() {
  return isStationSelectedInConfig(state.draftConfig);
}

function setStationRequiredMessage(message) {
  if (!els.stationRequiredMessage) {
    return;
  }
  els.stationRequiredMessage.textContent = message || '현재 역은 필수 설정입니다. 역을 선택한 뒤 저장해야 다른 기능을 사용할 수 있습니다.';
  els.stationRequiredMessage.classList.remove('hidden');
}

function updateStationRequirementUi(message = '') {
  if (!state.draftConfig || !els.sidebarPanel) {
    return false;
  }

  const savedSelected = isRequiredStationSaved();
  const draftSelected = isRequiredStationDraftSelected();
  const required = !savedSelected || !draftSelected;
  const savePromptRequired = !savedSelected && draftSelected;
  state.stationRequirementActive = required;
  document.body.classList.toggle('station-required-active', required);
  els.sidebarPanel.classList.toggle('station-required-mode', required);
  els.sidebarPanel.classList.toggle('station-save-required', savePromptRequired);
  els.trainStationField?.classList.toggle('station-required-field', required && !draftSelected);
  if (els.selectTrainStation) {
    els.selectTrainStation.required = true;
    els.selectTrainStation.setAttribute('aria-required', 'true');
    els.selectTrainStation.setAttribute('aria-invalid', required && !draftSelected ? 'true' : 'false');
  }
  if (els.btnSaveSidebarSettings) {
    els.btnSaveSidebarSettings.classList.toggle('station-save-prompt', savePromptRequired);
    if (savePromptRequired) {
      els.btnSaveSidebarSettings.setAttribute('aria-describedby', 'stationRequiredMessage');
    } else {
      els.btnSaveSidebarSettings.removeAttribute('aria-describedby');
    }
  }

  if (required) {
    [els.settingsPanel, els.trainInfoPanel, els.filePanel].forEach((panel) => panel?.classList.add('hidden'));
    els.sidebarPanel.classList.remove('hidden');
    setStationRequiredMessage(message || (draftSelected
      ? '현재 역을 저장해야 다른 기능을 사용할 수 있습니다. 저장 버튼을 눌러 주세요.'
      : '현재 역은 필수 설정입니다. 역을 선택한 뒤 저장해야 다른 기능을 사용할 수 있습니다.'));
    if (els.btnSaveSidebarSettings) {
      els.btnSaveSidebarSettings.disabled = !draftSelected;
    }
    if (els.btnCloseSidebarPanel) {
      els.btnCloseSidebarPanel.disabled = true;
    }
    if (els.btnResetSidebarDefaults) {
      els.btnResetSidebarDefaults.disabled = true;
    }
    if (els.btnRefreshTimetable) {
      els.btnRefreshTimetable.disabled = !draftSelected;
    }
  } else {
    els.stationRequiredMessage?.classList.add('hidden');
    [els.btnSaveSidebarSettings, els.btnCloseSidebarPanel, els.btnResetSidebarDefaults, els.btnRefreshTimetable].forEach((button) => {
      if (button) {
        button.disabled = false;
      }
    });
  }

  updateToolbarVisibility();
  return required;
}

function enforceRequiredStationSelection(message = '') {
  const required = updateStationRequirementUi(message);
  if (required) {
    markUserActive();
    setTimeout(() => els.selectTrainStation?.focus(), 0);
    return false;
  }
  return true;
}

function setPanelVisible(panelEl, visible) {
  if (state.stationRequirementActive && panelEl === els.sidebarPanel && !visible) {
    enforceRequiredStationSelection('현재 역을 저장해야 위젯 설정창을 닫을 수 있습니다.');
    return;
  }
  if (state.stationRequirementActive && visible && panelEl !== els.sidebarPanel) {
    enforceRequiredStationSelection();
    return;
  }
  panelEl.classList.toggle('hidden', !visible);
  updateToolbarVisibility();
  markUserActive();
}

function toggleExclusivePanel(panelEl) {
  if (state.stationRequirementActive && panelEl !== els.sidebarPanel) {
    enforceRequiredStationSelection();
    return;
  }
  const shouldOpen = panelEl.classList.contains('hidden');
  if (state.stationRequirementActive && panelEl === els.sidebarPanel && !shouldOpen) {
    enforceRequiredStationSelection('현재 역을 저장해야 위젯 설정창을 닫을 수 있습니다.');
    return;
  }
  [els.settingsPanel, els.sidebarPanel, els.trainInfoPanel, els.filePanel].forEach((panel) => {
    if (!panel) {
      return;
    }
    panel.classList.toggle('hidden', !(shouldOpen && panel === panelEl));
  });
  updateToolbarVisibility();
  markUserActive();
}

function makeLifeIcon(path) {
  const icon = document.createElement('span');
  icon.className = 'weather-mini-icon life-info-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = `<svg viewBox="0 0 24 24">${path}</svg>`;
  return icon;
}

function createLifeInfoRow(label, valueEl, iconPath) {
  const row = document.createElement('div');
  row.className = 'life-info-row';
  const text = document.createElement('div');
  text.className = 'life-info-text';
  const labelEl = document.createElement('span');
  labelEl.className = 'life-info-label';
  labelEl.textContent = label;
  valueEl.classList.add('life-info-value');
  text.append(labelEl, valueEl);
  row.append(makeLifeIcon(iconPath), text);
  return row;
}

function getCurrentStationDisplayName() {
  const settings = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable);
  return settings.stationName;
}

function getSelectedStationWeatherLocation() {
  const settings = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable);
  return trainStations[settings.stationCode] || null;
}

function updateStationDisplayName() {
  if (els.sidebarStationName) {
    els.sidebarStationName.textContent = getCurrentStationDisplayName();
  }
}

function setWeatherWidgetLoadFailed(loadFailed) {
  const nextValue = !!loadFailed;
  if (state.weatherLoadFailed === nextValue) {
    return;
  }

  state.weatherLoadFailed = nextValue;
  const weatherElements = els.fullscreenSidebar?.querySelectorAll(
    '.weather-location-card, .weather-main-card, .weather-duo, .weather-mini-card'
  ) || [];
  weatherElements.forEach((element) => {
    element.classList.toggle('widget-runtime-hidden', state.weatherLoadFailed);
  });
  renderSidebarWidgetControls();
}

function arrangeSidebarInfoCards() {
  ensureSidebarWidgetStructure();

  if (els.fullscreenSidebar?.dataset.arranged === 'true') {
    applySidebarWidgets();
    return;
  }

  els.fullscreenSidebar?.querySelector('.weather-location-card')?.remove();

  const weatherCard = els.fullscreenSidebar?.querySelector('.weather-main-card');
  if (weatherCard) {
    weatherCard.classList.add('weather-card', 'integrated-weather-card');
    els.weatherFeelsLike?.remove();
    const title = document.createElement('div');
    title.className = 'weather-card-title';
    title.textContent = '날씨';
    weatherCard.append(title);

    const header = document.createElement('div');
    header.className = 'weather-card-main';
    header.append(els.weatherIcon, els.weatherTemp.parentElement);
    weatherCard.append(header);

    const range = document.createElement('div');
    range.className = 'weather-range-row';
    range.append(els.weatherLow, els.weatherHigh);
    weatherCard.append(range);
    applyTemperatureDisplayOrder();

    const lifeSection = document.createElement('div');
    lifeSection.className = 'weather-life-section';
    lifeSection.append(
      createLifeInfoRow('강수확률', els.weatherPrecip, '<path d="M12 2.5S5 10 5 15a7 7 0 0 0 14 0c0-5-7-12.5-7-12.5Z"/>'),
      createLifeInfoRow('대기질', els.weatherAirQuality, '<path d="M12 22V8"/><path d="m5 12 7-7 7 7"/><path d="M5 19h14"/>'),
      createLifeInfoRow('일몰', els.weatherSunTime, '<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h20"/><path d="M5 18a7 7 0 0 1 14 0"/>')
    );
    weatherCard.append(lifeSection);
  }

  els.fullscreenSidebar?.querySelector('.weather-duo')?.remove();

  els.fullscreenSidebar?.querySelectorAll('.weather-mini-card').forEach((card) => card.remove());
  if (els.fullscreenSidebar) {
    els.fullscreenSidebar.dataset.arranged = 'true';
  }
  applySidebarWidgets();
  updateStationDisplayName();
}

function openSettingsPanel() {
  setPanelVisible(els.settingsPanel, true);
}

function isAnyPanelOpen() {
  return !els.settingsPanel.classList.contains('hidden')
    || !els.trainInfoPanel.classList.contains('hidden')
    || !els.filePanel.classList.contains('hidden')
    || !els.sidebarPanel.classList.contains('hidden');
}

function getNoticeIdentity(item) {
  return `${item?.type || ''}:${String(item?.path || '').trim().toLowerCase()}`;
}

async function addNoticeFiles() {
  const selected = await window.desktopAPI.pickMediaFiles();
  if (!Array.isArray(selected) || !selected.length) {
    return { added: 0, duplicate: 0 };
  }

  const existing = new Set(state.draftConfig.player.playlist.map(getNoticeIdentity));
  let added = 0;
  let duplicate = 0;
  selected
    .map(createPlaylistItemFromPickedMedia)
    .filter(Boolean)
    .forEach((item) => {
      const identity = getNoticeIdentity(item);
      if (existing.has(identity)) {
        duplicate += 1;
        return;
      }
      existing.add(identity);
      state.draftConfig.player.playlist.push(item);
      added += 1;
    });

  if (added > 0) {
    renderPlaylist();
    await refreshMissingFlags();
    showStatusOverride(`${added}개 공지를 추가했습니다. ‘공지 저장’을 눌러 완료해 주세요.${duplicate ? ` 중복 ${duplicate}개는 제외했습니다.` : ''}`);
  } else if (duplicate > 0) {
    showStatusOverride(`이미 등록된 공지 ${duplicate}개를 제외했습니다.`);
  }

  return { added, duplicate };
}

function renderPlaylist() {
  const list = state.draftConfig.player.playlist;
  els.playlistTBody.innerHTML = '';

  const playableCount = list.filter(item => getPlaylistItemPublishState(item).playable && !state.runtimeUnplayableSlides.has(getSlideKey(item))).length;
  if (els.playlistSummary) {
    els.playlistSummary.textContent = `전체 ${list.length}개 · 현재 재생 ${playableCount}개`;
  }
  if (els.btnCheckMissing) {
    els.btnCheckMissing.disabled = list.length === 0;
  }

  if (!list.length) {
    const emptyRow = document.createElement('tr');
    emptyRow.innerHTML = `
      <td class="playlist-empty-cell" colspan="1">
        <div class="playlist-empty-content">
          <strong>등록된 공지가 없습니다.</strong>
          <span>이미지 또는 동영상 파일을 추가해 재생 목록을 시작하세요.</span>
          <button class="playlist-empty-add" type="button">첫 공지 파일 추가</button>
        </div>
      </td>
    `;
    emptyRow.querySelector('.playlist-empty-add')?.addEventListener('click', () => {
      addNoticeFiles().catch((err) => {
        console.error('Failed to add notice files:', err);
        showAppToast('공지 파일을 추가하지 못했습니다.', { tone: 'error', duration: 5000 });
      });
    });
    els.playlistTBody.appendChild(emptyRow);
    return;
  }

  list.forEach((item, index) => {
    const tr = document.createElement('tr');
    tr.className = 'playlist-row';
    tr.draggable = true;
    tr.dataset.index = String(index);

    const typeText = item.type === 'video' ? '동영상' : '이미지';
    const publishState = getPlaylistItemPublishState(item);
    const filename = getFilename(item.path);

    tr.innerHTML = `
      <td><article class="notice-card">
        <header class="notice-header">
          <span class="drag-handle" title="순서 변경">☰</span>
          <div class="notice-name"><small>${typeText}</small><strong>${escapeHtml(filename)}</strong></div>
          <span class="notice-status ${publishState.className}">${publishState.label}</span>
          <button class="delete-btn" type="button" aria-label="${escapeHtml(filename)} 삭제">삭제</button>
        </header>
        <div class="notice-controls">
          <label>재생 시간(초)<input class="duration-input" type="number" min="1" max="86400" value="${Number(item.duration) || 5}"></label>
          <label class="notice-check"><input class="fullscreen-toggle" type="checkbox" ${item.fullscreenNotice ? 'checked' : ''}>전체화면</label>
          <div class="fullscreen-options" ${item.fullscreenNotice ? '' : 'hidden'}>
            <label>재생 후 대기(초)<input class="repeat-seconds" type="number" min="1" max="86400" value="${normalizeFullscreenOptions(item).repeatSeconds}"></label>
            ${item.type === 'video' ? '<label class="notice-check"><input class="play-to-end" type="checkbox" ' + (item.playToEnd ? 'checked' : '') + '>끝까지 재생</label>' : ''}
          </div>
        </div>
        <div class="notice-dates">
          ${['start','end'].map((side) => {
            const start = side === 'start';
            const label = start ? '게시 시작' : '게시 종료';
            const schedule = normalizeNoticeSchedule(item);
            return `<div><strong>${label}${start ? '' : ' (00:00은 다음 날 자정)'}</strong><div class="notice-date-pair">
              <input class="publish-${side}-input" type="date" value="${start ? schedule.publishStartDate : schedule.publishEndDate}" aria-label="${label} 날짜">
              <input class="publish-${side}-time" type="time" value="${start ? schedule.publishStartTime : schedule.publishEndTime}" aria-label="${label} 시각"></div></div>`;
          }).join('')}
        </div>
      </article></td>
    `;

    const durationInput = tr.querySelector('.duration-input');
    durationInput.disabled = item.fullscreenNotice && item.type === 'video' && item.playToEnd;
    const toggle = tr.querySelector('.fullscreen-toggle');
    const interval = tr.querySelector('.repeat-seconds');
    const toEnd = tr.querySelector('.play-to-end');
    function updateFullscreenOptions() {
      Object.assign(item, normalizeFullscreenOptions({
        fullscreenNotice: toggle.checked, repeatSeconds: interval.value, playToEnd: toEnd?.checked
      }));
      renderPlaylist();
      showSlide(state.currentIndex);
      syncDraftState();
    }
    toggle.onchange = interval.onchange = updateFullscreenOptions;
    if (toEnd) toEnd.onchange = updateFullscreenOptions;
    durationInput.addEventListener('change', () => {
      const value = Math.max(1, Number(durationInput.value) || 5);
      state.draftConfig.player.playlist[index].duration = value;
      syncDraftState();
    });

    const publishStartInput = tr.querySelector('.publish-start-input');
    const publishEndInput = tr.querySelector('.publish-end-input');
    const updatePublishDates = () => {
      const target = state.draftConfig.player.playlist[index];
      if (!target) {
        return;
      }
      const schedule = normalizeNoticeSchedule({
        ...target,
        publishStartTime: tr.querySelector('.publish-start-time').value,
        publishStartDate: publishStartInput.value,
        publishEndTime: tr.querySelector('.publish-end-time').value,
        publishEndDate: publishEndInput.value
      }, target.addedDate);
      Object.assign(target, schedule);
      tr.querySelector('.publish-start-time').value = schedule.publishStartTime;
      tr.querySelector('.publish-end-time').value = schedule.publishEndTime;
      refreshNoticePublishState();
      scheduleNoticePublishStateRefresh();
      syncDraftState();
    };
    tr.querySelector('.publish-start-time').addEventListener('change', updatePublishDates);
    publishStartInput.addEventListener('change', updatePublishDates);
    tr.querySelector('.publish-end-time').addEventListener('change', updatePublishDates);
    publishEndInput.addEventListener('change', updatePublishDates);

    tr.querySelector('.delete-btn').addEventListener('click', () => {
      state.draftConfig.player.playlist.splice(index, 1);
      if (state.currentIndex >= state.draftConfig.player.playlist.length) {
        state.currentIndex = 0;
      }
      applyLayout();
      renderPlaylist();
      showSlide(state.currentIndex);
      syncDraftState();
    });

    tr.addEventListener('dragstart', () => {
      state.dragIndex = Number(tr.dataset.index);
      tr.classList.add('dragging');
    });

    tr.addEventListener('dragend', () => {
      tr.classList.remove('dragging');
      state.dragIndex = null;
    });

    tr.addEventListener('dragover', (event) => {
      event.preventDefault();
    });

    tr.addEventListener('drop', (event) => {
      event.preventDefault();
      const toIndex = Number(tr.dataset.index);
      const fromIndex = state.dragIndex;
      if (Number.isNaN(fromIndex) || fromIndex === toIndex) {
        return;
      }
      const listRef = state.draftConfig.player.playlist;
      const [moved] = listRef.splice(fromIndex, 1);
      listRef.splice(toIndex, 0, moved);
      renderPlaylist();
      showSlide(state.currentIndex);
      syncDraftState();
    });

    els.playlistTBody.appendChild(tr);
  });
}

function updateDirtyUi(dirty) {
  state.isDirty = !!dirty;
  document.body.classList.toggle('settings-dirty', state.isDirty);
  const label = state.isDirty ? '저장하지 않은 변경 사항' : '모든 변경 사항 저장됨';
  if (els.toolbarUnsavedStatus) {
    els.toolbarUnsavedStatus.textContent = state.isDirty ? '저장 필요' : '저장됨';
  }
  document.querySelectorAll('.panel-save-state').forEach((element) => {
    element.textContent = label;
  });
}

async function syncDraftState() {
  const normalized = normalizeForSave(state.draftConfig);
  const dirty = !configsEqual(state.savedConfig, normalized);
  updateDirtyUi(dirty);
  await window.desktopAPI.updateDraft(normalized);
  await window.desktopAPI.setDirty(dirty);
}

async function saveSettingsToDisk({ toastMessage = '' } = {}) {
  try {
    const normalized = normalizeForSave(state.draftConfig);
    const saved = await window.desktopAPI.saveConfig(normalized);
    state.savedConfig = deepClone(saved);
    state.draftConfig = mergeUIState(state.draftConfig, state.savedConfig);
    await window.desktopAPI.setDirty(false);
    updateDirtyUi(false);
    applyLayout();
    applySidebarWidth(state.draftConfig.sidebar?.width);
    applySidebarLogo();
    applySidebarWidgets();
    updateStationDisplayName();
    applyBrowserSettings();
    applySettingsToForm();
    await refreshStartupStatus();
    await refreshUpdateStatus();
    scheduleTrainInfoAutoRefresh();
    renderPlaylist();
    showSlide(state.currentIndex, { force: true });
    updateBackgroundWidgetTasks();
    updateStationRequirementUi();
    if (toastMessage) {
      showAppToast(toastMessage);
    }
    return true;
  } catch (err) {
    console.error('Failed to save settings:', err);
    showAppToast('설정을 저장하지 못했습니다. 다시 시도해 주세요.', { tone: 'error', duration: 5000 });
    return false;
  }
}

function applyDraftConfigToUI({ firstSlide = false } = {}) {
  applyLayout();
  applySidebarWidth(state.draftConfig.sidebar?.width);
  applySidebarLogo();
  applyBrowserSettings();
  applySettingsToForm();
  scheduleTrainInfoAutoRefresh();
  updateBackgroundWidgetTasks();
  renderPlaylist();
  showSlide(firstSlide ? 0 : state.currentIndex);
  updateStationRequirementUi();
}

function createDefaultConfigForReset() {
  const nextConfig = deepClone(defaultConfig);
  nextConfig.browser = {
    ...nextConfig.browser,
    dragReplay: normalizeDragReplaySettings(nextConfig.browser?.dragReplay, nextConfig.layout?.splitRatio)
  };
  return nextConfig;
}

function resetGeneralSettingsToDefaults() {
  const defaults = createDefaultConfigForReset();
  state.draftConfig.window = normalizeWindowSettings(defaults.window);
  state.draftConfig.ui = normalizeUiSettings(defaults.ui);
  state.draftConfig.maintenance = normalizeMaintenanceSettings(defaults.maintenance);
}

function resetTrainInfoSettingsToDefaults() {
  const defaults = createDefaultConfigForReset();
  state.draftConfig.layout = normalizeLayoutSettings(defaults.layout);
  state.draftConfig.browser = {
    ...deepClone(defaults.browser),
    dragReplay: normalizeDragReplaySettings(defaults.browser.dragReplay, defaults.layout?.splitRatio),
    autoRefresh: normalizeTrainInfoAutoRefreshSettings(defaults.browser.autoRefresh)
  };
}

function resetNoticeSettingsToDefaults() {
  const defaults = createDefaultConfigForReset();
  state.currentIndex = 0;
  state.draftConfig.player = {
    transition: normalizeTransition(defaults.player?.transition),
    playlist: []
  };
}

function mergeUIState(oldConfig, newConfig) {
  const listWithState = (newConfig.player.playlist || []).map((savedItem) => {
    const existing = (oldConfig.player.playlist || []).find((i) => i.path === savedItem.path && i.type === savedItem.type);
    return {
      ...savedItem,
      missing: existing ? !!existing.missing : false
    };
  });
  const browserConfig = newConfig.browser || {};
  const layoutConfig = normalizeLayoutSettings(newConfig.layout);
  return {
    ...deepClone(newConfig),
    browser: {
      url: normalizeUrl(browserConfig.url || defaultConfig.browser.url),
      popupMode: ['block', 'allow', 'current'].includes(browserConfig.popupMode) ? browserConfig.popupMode : defaultConfig.browser.popupMode,
      zoomPercent: normalizeZoomPercent(browserConfig.zoomPercent),
      dragReplay: normalizeDragReplaySettings(browserConfig.dragReplay, layoutConfig.splitRatio),
      autoRefresh: normalizeTrainInfoAutoRefreshSettings(browserConfig.autoRefresh)
    },
    layout: layoutConfig,
    window: normalizeWindowSettings(newConfig.window),
    ui: normalizeUiSettings(newConfig.ui),
    maintenance: normalizeMaintenanceSettings(newConfig.maintenance),
    sidebar: {
      ...defaultConfig.sidebar,
      ...(newConfig.sidebar || {}),
      width: clampSidebarWidth(newConfig.sidebar?.width),
      logoPath: normalizeLogoPath(newConfig.sidebar?.logoPath),
      widgetDefaultsVersion: SIDEBAR_WIDGET_DEFAULTS_VERSION,
      widgets: normalizeSidebarWidgets(newConfig.sidebar?.widgets),
      multiWidget: normalizeMultiWidgetSettings(newConfig.sidebar?.multiWidget),
      timetable: normalizeTimetableSettings(newConfig.sidebar?.timetable)
    },
    player: {
      transition: normalizeTransition(newConfig.player?.transition),
      playlist: listWithState
    }
  };
}

function bindSettingsForm() {
  const update = async () => {
    const previousUrl = state.draftConfig.browser.url;
    const nextUrl = normalizeUrl(els.inputUrl.value);
    state.draftConfig.browser.url = nextUrl;
    state.draftConfig.browser.zoomPercent = normalizeZoomPercent(els.inputZoomPercent?.value);
    state.draftConfig.browser.popupMode = els.checkBlockPopups?.checked
      ? 'block'
      : (els.selectPopupMode?.value === 'current' ? 'current' : 'allow');
    setDraftTrainInfoAutoRefreshSettings({
      enabled: !!els.checkTrainAutoRefreshEnabled?.checked,
      intervalHours: els.inputTrainAutoRefreshHours?.value
    });
    setDraftDragReplaySettings({ enabled: !!els.checkDragReplayEnabled?.checked });
    state.draftConfig.layout = normalizeLayoutSettings({
      ...(state.draftConfig.layout || {}),
      splitRatio: els.selectSplitRatio.value,
      hideNoticeWhenEmpty: els.checkHideNoticeWhenEmpty
        ? els.checkHideNoticeWhenEmpty.checked
        : state.draftConfig.layout?.hideNoticeWhenEmpty
    });
    state.draftConfig.player.transition = normalizeTransition(els.selectTransition.value);
    state.draftConfig.ui = normalizeUiSettings({
      ...(state.draftConfig.ui || {}),
      adminOptionsEnabled: els.checkAdminOptions ? els.checkAdminOptions.checked : state.draftConfig.ui?.adminOptionsEnabled
    });
    state.draftConfig.window = normalizeWindowSettings({
      ...(state.draftConfig.window || {}),
      alwaysOnTop: els.checkAlwaysOnTop.checked,
      preventMinimize: els.checkPreventMin.checked,
      autoStart: els.checkAutoStart ? els.checkAutoStart.checked : state.draftConfig.window?.autoStart,
      startFullscreen: els.checkStartFullscreen ? els.checkStartFullscreen.checked : state.draftConfig.window?.startFullscreen
    });
    state.draftConfig.maintenance = normalizeMaintenanceSettings({
      ...(state.draftConfig.maintenance || {}),
      autoUpdateEnabled: els.checkAutoUpdateEnabled
        ? els.checkAutoUpdateEnabled.checked
        : state.draftConfig.maintenance?.autoUpdateEnabled,
      updateTime: els.inputUpdateTime?.value,
      unavailableStartTime: els.inputUnavailableStartTime?.value,
      unavailableEndTime: els.inputUnavailableEndTime?.value
    });
    state.draftConfig.sidebar = {
      ...(state.draftConfig.sidebar || {}),
      width: clampSidebarWidth(els.inputSidebarWidth?.value),
      logoPath: normalizeLogoPath(els.inputLogoPath?.value)
    };
    applyLayout();
    applySidebarWidth(state.draftConfig.sidebar.width);
    applySidebarLogo();
    applyBrowserZoom();
    syncWebviewPopupPermission();
    scheduleTrainInfoAutoRefresh();
    renderDragReplayStatus();
    updatePopupModeVisibility();
    renderMaintenanceStatus();
    renderStartupStatus();
    updateAdminOptionVisibility();
    if (nextUrl !== previousUrl) {
      applyBrowserSettings();
    } else {
      suppressInPagePopups();
    }

    await window.desktopAPI.setAlwaysOnTop(state.draftConfig.window.alwaysOnTop);
    await window.desktopAPI.setPreventMinimize(state.draftConfig.window.preventMinimize);
    await syncDraftState();
  };

  [
    els.inputUrl,
    els.inputZoomPercent,
    els.checkBlockPopups,
    els.selectPopupMode,
    els.checkTrainAutoRefreshEnabled,
    els.inputTrainAutoRefreshHours,
    els.checkDragReplayEnabled,
    els.checkAdminOptions,
    els.selectSplitRatio,
    els.checkHideNoticeWhenEmpty,
    els.selectTransition,
    els.checkAlwaysOnTop,
    els.checkPreventMin,
    els.checkAutoStart,
    els.checkStartFullscreen,
    els.checkAutoUpdateEnabled,
    els.inputUpdateTime,
    els.inputUnavailableStartTime,
    els.inputUnavailableEndTime,
    els.inputSidebarWidth,
    els.inputLogoPath
  ].forEach((input) => {
    if (!input) return;
    input.addEventListener('change', update);
    input.addEventListener('blur', update);
  });

  DRAG_REPLAY_PROFILE_KEYS.forEach((profileKey) => {
    const controls = getDragReplayControls(profileKey);
    controls.btnStartDragRecord?.addEventListener('click', () => {
      startDragReplayRecording(profileKey);
    });

    controls.btnClearDragRecord?.addEventListener('click', async () => {
      if (state.dragRecordInProgress && state.dragRecordProfile === profileKey) {
        await stopDragReplayRecording('드래그 녹화를 중단하고 기본값으로 되돌렸습니다.');
      }
      setDraftDragReplaySettings({ gesture: getDraftDragReplayDefaultGesture(profileKey) }, profileKey);
      renderDragReplayStatus('드래그 보정을 기본값으로 되돌렸습니다.', profileKey);
      await syncDraftState();
    });

    controls.btnSaveDragReplayDefault?.addEventListener('click', async () => {
      const gesture = readDragReplayGestureFromInputs(profileKey) || getDraftDragReplayProfile(profileKey).gesture;
      if (!gesture) {
        renderDragReplayStatus('저장할 드래그 보정값이 없습니다.', profileKey);
        return;
      }
      setDraftDragReplaySettings({ gesture, defaultGesture: gesture }, profileKey);
      const saved = await saveSettingsToDisk({
        toastMessage: `${DRAG_REPLAY_PROFILE_LABELS[profileKey]} 드래그 보정 기본값이 저장되었습니다.`
      });
      if (saved) {
        renderDragReplayStatus('드래그 보정 기본값이 저장되었습니다.', profileKey);
      }
    });

    [
      controls.inputDragStartXPercent,
      controls.inputDragStartYPercent,
      controls.inputDragEndXPercent,
      controls.inputDragEndYPercent,
      controls.inputDragDurationMs
    ].forEach((input) => {
      if (!input) {
        return;
      }
      input.addEventListener('change', () => updateDragReplayGestureFromInputs(profileKey));
      input.addEventListener('blur', () => updateDragReplayGestureFromInputs(profileKey));
    });
  });
}

function bindToolbarAndPanels() {
  if (els.browserTitleWidget) {
    els.browserTitleWidget.addEventListener('click', () => {
      refreshBrowserAndActivateLine4('manual-click');
    });

    els.browserTitleWidget.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') {
        return;
      }
      event.preventDefault();
      refreshBrowserAndActivateLine4('manual-keyboard');
    });
  }

  els.btnFullscreen.addEventListener('click', async () => {
    if (state.stationRequirementActive) {
      enforceRequiredStationSelection();
      return;
    }
    if (state.isDirty) {
      const saved = await saveSettingsToDisk({
        toastMessage: '변경 사항을 저장하고 사이니지 모드를 시작합니다.'
      });
      if (!saved) {
        return;
      }
    }
    state.isFullscreen = await window.desktopAPI.toggleFullscreen();
    updateToolbarVisibility();
  });

  els.btnWindowMinimize?.addEventListener('click', () => {
    window.desktopAPI.minimizeWindow?.();
  });

  els.btnWindowMaximize?.addEventListener('click', async () => {
    if (typeof window.desktopAPI.toggleMaximize === 'function') {
      await window.desktopAPI.toggleMaximize();
    }
    state.isFullscreen = await window.desktopAPI.isFullscreen();
    updateToolbarVisibility();
  });

  els.btnWindowClose?.addEventListener('click', () => {
    window.desktopAPI.requestQuit();
  });

  els.btnSidebarSettings.addEventListener('click', () => {
    toggleExclusivePanel(els.sidebarPanel);
    renderTimetableSettingsStatus();
    updateAdminOptionVisibility();
  });

  els.btnTrainInfoSettings?.addEventListener('click', () => {
    toggleExclusivePanel(els.trainInfoPanel);
    renderDragReplayStatus();
  });

  els.btnFileManager.addEventListener('click', () => {
    toggleExclusivePanel(els.filePanel);
  });

  els.btnScreenSettings.addEventListener('click', () => {
    toggleExclusivePanel(els.settingsPanel);
    updateAdminOptionVisibility();
  });

  els.btnPickLogoFile?.addEventListener('click', async () => {
    const selected = await window.desktopAPI.pickImageFile?.();
    if (!selected) {
      return;
    }
    state.draftConfig.sidebar = {
      ...(state.draftConfig.sidebar || {}),
      logoPath: selected
    };
    if (els.inputLogoPath) {
      els.inputLogoPath.value = selected;
    }
    applySidebarLogo();
    await syncDraftState();
  });

  els.btnCloseFilePanel.addEventListener('click', () => {
    setPanelVisible(els.filePanel, false);
  });

  els.btnCloseSidebarPanel.addEventListener('click', () => {
    if (state.stationRequirementActive) {
      enforceRequiredStationSelection('현재 역을 저장해야 위젯 설정창을 닫을 수 있습니다.');
      return;
    }
    setPanelVisible(els.sidebarPanel, false);
  });

  els.btnSaveSidebarSettings.addEventListener('click', async () => {
    updateSidebarSettingsFromForm();
    if (!isRequiredStationDraftSelected()) {
      enforceRequiredStationSelection('현재 역을 선택해야 저장할 수 있습니다.');
      return;
    }
    const wasStationRequirementActive = state.stationRequirementActive;
    const previousSavedStationCode = normalizeTimetableSettings(state.savedConfig?.sidebar?.timetable).stationCode;
    const nextStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
    const saved = await saveSettingsToDisk({ toastMessage: '위젯 설정이 저장되었습니다.' });
    if (!saved) {
      return;
    }
    setPanelVisible(els.sidebarPanel, false);
    if (wasStationRequirementActive && !previousSavedStationCode && nextStationCode) {
      scheduleTrainInfoCorrectionAfterStationSave();
    }
  });

  els.btnResetSidebarDefaults?.addEventListener('click', async () => {
    const defaultSidebar = deepClone(defaultConfig.sidebar);
    state.draftConfig.sidebar = {
      ...defaultSidebar,
      logoPath: normalizeLogoPath(defaultSidebar.logoPath),
      widgets: normalizeSidebarWidgets(defaultSidebar.widgets),
      multiWidget: normalizeMultiWidgetSettings(defaultSidebar.multiWidget),
      timetable: normalizeTimetableSettings(defaultSidebar.timetable)
    };
    applySidebarWidth(state.draftConfig.sidebar.width);
    applySidebarLogo();
    applySidebarWidgets();
    applySettingsToForm();
    updateBackgroundWidgetTasks({ forceWeather: true });
    renderTimetableSettingsStatus();
    await syncDraftState();
  });

  els.btnRefreshTimetable.addEventListener('click', async () => {
    await refreshTimetableManually();
  });

  els.btnCloseSettings.addEventListener('click', () => {
    setPanelVisible(els.settingsPanel, false);
  });

  els.btnSaveSettings.addEventListener('click', async () => {
    const saved = await saveSettingsToDisk({ toastMessage: '일반 설정이 저장되었습니다.' });
    if (!saved) {
      return;
    }
    setPanelVisible(els.settingsPanel, false);
  });

  els.btnSaveNoticeSettings?.addEventListener('click', async () => {
    const saved = await saveSettingsToDisk({ toastMessage: '공지 설정이 저장되었습니다.' });
    if (!saved) {
      return;
    }
    setPanelVisible(els.filePanel, false);
  });

  els.btnOpenStartupFolder?.addEventListener('click', async () => {
    if (typeof window.desktopAPI.openStartupFolder !== 'function') {
      els.startupStatus.textContent = 'Windows 시작 프로그램: 폴더 열기 기능을 사용할 수 없습니다.';
      return;
    }
    els.startupStatus.textContent = 'Windows 시작 프로그램: 시작프로그램 폴더를 여는 중';
    try {
      const result = await window.desktopAPI.openStartupFolder();
      els.startupStatus.textContent = result?.ok
        ? 'Windows 시작 프로그램: 시작프로그램 폴더를 열었습니다.'
        : `Windows 시작 프로그램: 폴더 열기 실패 (${result?.error || '알 수 없는 오류'})`;
    } catch (err) {
      els.startupStatus.textContent = `Windows 시작 프로그램: 폴더 열기 실패 (${err.message || err})`;
    }
  });

  els.btnOpenStartupSettings?.addEventListener('click', async () => {
    if (typeof window.desktopAPI.openWindowsStartupSettings !== 'function') {
      els.startupStatus.textContent = 'Windows 시작 프로그램: 설정 창 열기 기능을 사용할 수 없습니다.';
      return;
    }
    els.startupStatus.textContent = 'Windows 시작 프로그램: Windows 설정 창을 여는 중';
    try {
      const result = await window.desktopAPI.openWindowsStartupSettings();
      els.startupStatus.textContent = result?.ok
        ? 'Windows 시작 프로그램: Windows 시작프로그램 설정 창을 열었습니다.'
        : `Windows 시작 프로그램: 설정 창 열기 실패 (${result?.error || '알 수 없는 오류'})`;
    } catch (err) {
      els.startupStatus.textContent = `Windows 시작 프로그램: 설정 창 열기 실패 (${err.message || err})`;
    }
  });

  els.btnCheckForUpdates?.addEventListener('click', async () => {
    renderUpdateStatus({
      ...(state.updateStatus || {}),
      state: 'checking',
      message: '업데이트 확인 중'
    });
    try {
      renderUpdateStatus(await window.desktopAPI.checkForUpdates?.());
    } catch (err) {
      renderUpdateStatus({
        supported: false,
        state: 'error',
        message: '업데이트 확인 실패',
        error: err.message || String(err)
      });
    }
  });

  els.btnInstallUpdate?.addEventListener('click', async () => {
    renderUpdateStatus({
      ...(state.updateStatus || {}),
      state: 'installing',
      message: '업데이트 설치 준비 중'
    });
    try {
      renderUpdateStatus(await window.desktopAPI.installUpdateNow?.());
    } catch (err) {
      renderUpdateStatus({
        supported: false,
        state: 'error',
        message: '업데이트 설치 실패',
        error: err.message || String(err)
      });
    }
  });

  els.btnCloseTrainInfoPanel?.addEventListener('click', () => {
    setPanelVisible(els.trainInfoPanel, false);
  });

  els.btnSaveTrainInfoSettings?.addEventListener('click', async () => {
    const saved = await saveSettingsToDisk({ toastMessage: '열차 위치 정보 설정이 저장되었습니다.' });
    if (!saved) {
      return;
    }
    setPanelVisible(els.trainInfoPanel, false);
  });

  els.btnCancelSettings.addEventListener('click', async () => {
    state.draftConfig = mergeUIState(state.draftConfig, deepClone(state.savedConfig));
    applyDraftConfigToUI();
    await syncDraftState();
    setPanelVisible(els.settingsPanel, false);
  });

  els.btnResetGeneralSettings?.addEventListener('click', async () => {
    resetGeneralSettingsToDefaults();
    applyDraftConfigToUI();
    await syncDraftState();
  });

  els.btnResetTrainInfoSettings?.addEventListener('click', async () => {
    resetTrainInfoSettingsToDefaults();
    applyDraftConfigToUI();
    await syncDraftState();
  });

  els.btnResetNoticeSettings?.addEventListener('click', async () => {
    resetNoticeSettingsToDefaults();
    applyDraftConfigToUI({ firstSlide: true });
    await syncDraftState();
  });

  els.btnResetAllDefaults?.addEventListener('click', async () => {
    const ok = window.confirm('프로그램 전체 설정을 기본값으로 초기화할까요? 일반 설정, 위젯, 열차 위치 정보, 공지 설정이 모두 기본값으로 저장됩니다.');
    if (!ok) {
      return;
    }
    state.currentIndex = 0;
    state.draftConfig = mergeUIState(state.draftConfig, createDefaultConfigForReset());
    await saveSettingsToDisk({ toastMessage: '전체 설정을 초기화하고 저장했습니다.' });
  });

  els.btnAddFiles.addEventListener('click', async () => {
    try {
      await addNoticeFiles();
    } catch (err) {
      console.error('Failed to add notice files:', err);
      showAppToast('공지 파일을 추가하지 못했습니다.', { tone: 'error', duration: 5000 });
    }
  });

  els.btnCheckMissing.addEventListener('click', async () => {
    await refreshMissingFlags();
  });
}

function bindDividerDrag() {
  let dragging = false;

  els.divider.addEventListener('mousedown', () => {
    if (state.noticePanelHidden) {
      return;
    }
    dragging = true;
    document.body.classList.add('is-dragging');
  });

  window.addEventListener('mousemove', (event) => {
    if (!dragging) {
      return;
    }

    const rect = els.splitRoot.getBoundingClientRect();
    const leftPx = event.clientX - rect.left;
    const leftPercent = (leftPx / rect.width) * 100;
    const clampedPercent = Math.min(90, Math.max(10, leftPercent));
    const rightPercent = 100 - clampedPercent;
    els.splitRoot.style.gridTemplateColumns = `${clampedPercent}fr 8px ${rightPercent}fr`;
  });

  window.addEventListener('mouseup', async () => {
    if (!dragging) {
      return;
    }
    dragging = false;
    document.body.classList.remove('is-dragging');
    if (state.noticePanelHidden) {
      return;
    }

    const rect = els.splitRoot.getBoundingClientRect();
    const cols = getComputedStyle(els.splitRoot).gridTemplateColumns.split(' ');
    const leftPx = Number(cols[0].replace('px', ''));
    const leftPercent = (leftPx / rect.width) * 100;
    state.draftConfig.layout.splitRatio = ratioFromPercent(leftPercent);
    applySplitByRatio(state.draftConfig.layout.splitRatio);
    applySettingsToForm();

    // Split ratio must be auto-saved after drag.
    await saveSettingsToDisk();
  });
}

function updateSidebarSettingsFromForm() {
  const previousStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
  const station = normalizeTrainStation({ stationCode: els.selectTrainStation?.value });
  const stationChanged = previousStationCode !== station.stationCode;
  state.draftConfig.sidebar = {
    ...(state.draftConfig.sidebar || {}),
    widgetDefaultsVersion: SIDEBAR_WIDGET_DEFAULTS_VERSION,
    width: clampSidebarWidth(els.inputSidebarWidth?.value),
    widgets: collectSidebarWidgetsFromControls(),
    multiWidget: collectMultiWidgetSettingsFromControls(),
    timetable: normalizeTimetableSettings({
      ...station,
      direction: els.selectTrainDirection?.value,
      displayFormat: els.selectTimetableDisplayFormat?.value
    })
  };
  applySidebarWidth(state.draftConfig.sidebar.width);
  applySidebarWidgets();
  renderSidebarWidgetControls();
  if (stationChanged) {
    invalidateWeatherForStationChange(station.stationCode);
  }
  updateBackgroundWidgetTasks();
  updateStationDisplayName();
  renderTimetableSettingsStatus();
  updateStationRequirementUi();
  syncDraftState().catch(() => {});
}

function bindSidebarSettingsForm() {
  [
    els.selectTrainStation,
    els.selectTrainDirection,
    els.selectTimetableDisplayFormat,
    els.inputSidebarWidth,
    els.checkMultiSolarTerm,
    els.checkMultiDailyAdvice,
    els.selectMultiTransition,
    els.inputMultiInterval,
    ...els.sidebarWidgetCheckboxes.values()
  ].forEach((input) => {
    if (!input) return;
    input.addEventListener('change', updateSidebarSettingsFromForm);
    input.addEventListener('blur', updateSidebarSettingsFromForm);
  });
}

function bindSidebarResizer() {
  if (!els.sidebarResizer) {
    return;
  }

  let resizing = false;
  let rafId = null;

  const updateWidth = (clientX) => {
    const width = clampSidebarWidth(clientX);
    if (rafId) {
      cancelAnimationFrame(rafId);
    }
    rafId = requestAnimationFrame(() => {
      applySidebarWidth(width);
    });
  };

  els.sidebarResizer.addEventListener('pointerdown', (event) => {
    resizing = true;
    els.sidebarResizer.setPointerCapture(event.pointerId);
    document.body.classList.add('is-sidebar-resizing');
    updateWidth(event.clientX);
  });

  els.sidebarResizer.addEventListener('pointermove', (event) => {
    if (!resizing) {
      return;
    }
    updateWidth(event.clientX);
  });

  const stopResize = async (event) => {
    if (!resizing) {
      return;
    }
    resizing = false;
    if (els.sidebarResizer.hasPointerCapture(event.pointerId)) {
      els.sidebarResizer.releasePointerCapture(event.pointerId);
    }
    document.body.classList.remove('is-sidebar-resizing');
    state.draftConfig.sidebar = {
      ...(state.draftConfig.sidebar || {}),
      width: clampSidebarWidth(getComputedStyle(document.documentElement).getPropertyValue('--sidebar-width'))
    };
    await syncDraftState();
  };

  els.sidebarResizer.addEventListener('pointerup', stopResize);
  els.sidebarResizer.addEventListener('pointercancel', stopResize);
}

function bindWebviewPopupHandling() {
  syncWebviewPopupPermission();

  if (typeof window.desktopAPI.onOpenPopupInCurrent === 'function') {
    window.desktopAPI.onOpenPopupInCurrent((url) => {
      loadBrowserUrlInWebview(url);
      suppressInPagePopups();
    });
  }

  els.browserView.addEventListener('did-start-loading', () => {
    logSmssLayoutState('webview-did-start-loading');
  });

  els.browserView.addEventListener('did-start-navigation', (event) => {
    logSmssLayoutState('webview-did-start-navigation', {
      url: event.url,
      isMainFrame: event.isMainFrame,
      isInPlace: event.isInPlace
    });
  });

  els.browserView.addEventListener('did-navigate', (event) => {
    logSmssLayoutState('webview-did-navigate', {
      url: event.url,
      httpResponseCode: event.httpResponseCode,
      httpStatusText: event.httpStatusText
    });
  });

  els.browserView.addEventListener('did-fail-load', (event) => {
    logSmssLayoutState('webview-did-fail-load', {
      errorCode: event.errorCode,
      errorDescription: event.errorDescription,
      validatedURL: event.validatedURL,
      isMainFrame: event.isMainFrame
    });
  });

  els.browserView.addEventListener('dom-ready', () => {
    logSmssLayoutState('webview-dom-ready');
    syncWebviewPopupPermission();
    applyBrowserZoom();
    suppressInPagePopups();
    clearSmssFocusArtifacts();
    scheduleAutoActivateLine4(900);
  });

  els.browserView.addEventListener('did-finish-load', () => {
    logSmssLayoutState('webview-did-finish-load');
    suppressInPagePopups();
    clearSmssFocusArtifacts();
    scheduleAutoActivateLine4(900);
  });

  els.browserView.addEventListener('did-stop-loading', () => {
    logSmssLayoutState('webview-did-stop-loading');
    suppressInPagePopups();
    clearSmssFocusArtifacts();
    scheduleAutoActivateLine4(900);
  });

  els.browserView.addEventListener('new-window', (event) => {
    const mode = getBrowserPopupMode();
    const popupUrl = normalizeUrl(event.url);
    if (popupUrl === 'about:blank') {
      event.preventDefault();
      return;
    }
    if (mode === 'block') {
      event.preventDefault();
      return;
    }

    if (mode === 'current') {
      event.preventDefault();
      loadBrowserUrlInWebview(popupUrl);
      suppressInPagePopups();
      return;
    }

    if (mode === 'allow') {
      event.preventDefault();
      window.desktopAPI.openPopupWindow(popupUrl);
    }
  });
}

function updateToolbarVisibility() {
  els.toolbar.classList.remove('hidden');
  els.splitRoot.classList.toggle('fullscreen', state.isFullscreen);
  document.body.classList.toggle('fullscreen-active', state.isFullscreen);
  if (!state.isFullscreen) {
    document.body.classList.remove('ui-idle');
    clearTimeout(state.uiIdleTimer);
    state.uiIdleTimer = null;
  } else {
    markUserActive();
  }
  if (state.smssLayoutFullscreenState !== state.isFullscreen) {
    state.smssLayoutFullscreenState = state.isFullscreen;
    logSmssLayoutState('fullscreen-state-changed', {
      isFullscreen: state.isFullscreen
    });
  }
  updateFullscreenButtonText();
}

function updateFullscreenButtonText() {
  if (els.btnFullscreen) {
    const label = state.isFullscreen ? '사이니지 모드 종료' : '사이니지 모드 시작';
    els.btnFullscreen.textContent = label;
    els.btnFullscreen.title = label;
    els.btnFullscreen.setAttribute('aria-label', label);
  }
}

function showToolbarTemporarily() {
  markUserActive();
}

function shouldHoldUiVisible() {
  return isAnyPanelOpen();
}

function markUserActive() {
  document.body.classList.remove('ui-idle');
  clearTimeout(state.uiIdleTimer);
  state.uiIdleTimer = null;

  if (!state.isFullscreen || shouldHoldUiVisible()) {
    return;
  }

  state.uiIdleTimer = setTimeout(() => {
    state.uiIdleTimer = null;
    if (!shouldHoldUiVisible()) {
      document.body.classList.add('ui-idle');
    }
  }, 5000);
}

function markBrowserTitleHintActive() {
  if (!els.browserTitleWidget) {
    return;
  }

  document.body.classList.add('show-browser-title-hint');
  clearTimeout(state.browserTitleHintTimer);
  state.browserTitleHintTimer = setTimeout(() => {
    document.body.classList.remove('show-browser-title-hint');
  }, 5000);
}

function bindActivityVisibility() {
  ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'].forEach((eventName) => {
    window.addEventListener(eventName, markUserActive, { passive: true });
  });
  window.addEventListener('mousemove', markBrowserTitleHintActive, { passive: true });
  window.addEventListener('mousedown', markBrowserTitleHintActive, { passive: true });
  markUserActive();
}

function bindFullscreenInteractions() {
  els.topHoverZone.addEventListener('mouseenter', () => {
    showToolbarTemporarily();
  });

  window.desktopAPI.onFullscreenChanged((isFullscreen) => {
    state.isFullscreen = isFullscreen;
    updateToolbarVisibility();
  });

  window.addEventListener('resize', async () => {
    refitDailyAdviceLayout();
    fitMultiInfoAdviceLayout();
    if (typeof window.desktopAPI.isFullscreen !== 'function') {
      return;
    }
    const isFullscreen = await window.desktopAPI.isFullscreen();
    if (state.isFullscreen !== isFullscreen) {
      state.isFullscreen = isFullscreen;
      updateToolbarVisibility();
    } else {
      updateFullscreenButtonText();
    }
  });
}

function togglePause() {
  if (state.stationRequirementActive) {
    enforceRequiredStationSelection();
    return;
  }
  state.isPaused = !state.isPaused;

  if (state.isPaused) {
    clearSlideTimer();
    if (els.slideVideo.classList.contains('active')) {
      els.slideVideo.pause();
    }
    return;
  }

  showSlide(state.currentIndex);
}

function bindShortcuts() {
  window.desktopAPI.onOpenSettings(() => {
    openSettingsPanel();
  });

  window.desktopAPI.onTogglePause(() => {
    togglePause();
  });

  if (typeof window.desktopAPI.onBrowserZoomChanged === 'function') {
    window.desktopAPI.onBrowserZoomChanged((zoomPercent) => {
      setBrowserZoomPercent(zoomPercent, { applyToWebview: false, syncDraft: true }).catch(() => {});
    });
  }
}

function getWeatherIcon(code) {
  if (code === 0) {
    return '<svg viewBox="0 0 64 64" role="img"><circle cx="32" cy="32" r="14" fill="#ffd166"/><g stroke="#ffd166" stroke-width="5" stroke-linecap="round"><path d="M32 5v8M32 51v8M5 32h8M51 32h8M12 12l6 6M46 46l6 6M52 12l-6 6M18 46l-6 6"/></g></svg>';
  }
  if ([1, 2, 3].includes(code)) {
    return '<svg viewBox="0 0 64 64" role="img"><circle cx="23" cy="25" r="12" fill="#ffd166"/><path d="M20 45h27a10 10 0 0 0 0-20 15 15 0 0 0-28-3 12 12 0 0 0 1 23z" fill="#dbeafe"/></svg>';
  }
  if ([45, 48].includes(code)) {
    return '<svg viewBox="0 0 64 64" role="img"><g stroke="#dbeafe" stroke-width="5" stroke-linecap="round"><path d="M12 22h40M8 34h48M14 46h36"/></g></svg>';
  }
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return '<svg viewBox="0 0 64 64" role="img"><path d="M18 34h30a10 10 0 0 0 0-20 15 15 0 0 0-28-3 12 12 0 0 0-2 23z" fill="#dbeafe"/><g stroke="#6ecbff" stroke-width="5" stroke-linecap="round"><path d="M22 43l-4 9M34 43l-4 9M46 43l-4 9"/></g></svg>';
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return '<svg viewBox="0 0 64 64" role="img"><path d="M18 32h30a10 10 0 0 0 0-20 15 15 0 0 0-28-3 12 12 0 0 0-2 23z" fill="#dbeafe"/><g fill="#ffffff"><circle cx="21" cy="45" r="3"/><circle cx="33" cy="51" r="3"/><circle cx="45" cy="45" r="3"/></g></svg>';
  }
  return '<svg viewBox="0 0 64 64" role="img"><path d="M18 38h30a11 11 0 0 0 0-22 16 16 0 0 0-30 4 11 11 0 0 0 0 18z" fill="#dbeafe"/><path d="M33 36l-7 13h9l-5 11 13-17h-9l5-7z" fill="#ffd166"/></svg>';
}

function formatHourMinute(value) {
  if (!value) {
    return '--:--';
  }
  const date = new Date(value);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function formatHourMinuteSecond(value) {
  if (!value) {
    return '--:--:--';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '--:--:--';
  }
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
}

function formatDateTime(value) {
  if (!value) {
    return '없음';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '없음';
  }
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${formatHourMinute(date)}`;
}

function formatLocalDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function parseDateKey(dateKey) {
  const [year, month, day] = String(dateKey || '').split('-').map((part) => Number.parseInt(part, 10));
  if (!year || !month || !day) {
    return null;
  }
  return new Date(year, month - 1, day);
}

function formatMonthDay(dateKey) {
  const date = parseDateKey(dateKey);
  if (!date) {
    return '--/--';
  }
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function formatKoreanMonthDay(dateKey) {
  const date = parseDateKey(dateKey);
  if (!date) {
    return '';
  }
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

function normalizeSolarTermDescription(text) {
  return String(text || '').replace(/^[^0-9A-Za-z가-힣'"]+\s*/u, '').trim();
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function directionKey(direction) {
  return direction === '상행' ? 'up' : 'down';
}

function getEffectiveServiceDate(now = new Date()) {
  const date = new Date(now);
  if (date.getHours() < 3) {
    date.setDate(date.getDate() - 1);
  }
  return date;
}

function isKoreanHoliday(date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const fixedHolidays = new Set(['1-1', '3-1', '5-5', '6-6', '8-15', '10-3', '10-9', '12-25']);
  return fixedHolidays.has(`${month}-${day}`);
}

function getServiceDayKey(now = new Date()) {
  const serviceDate = getEffectiveServiceDate(now);
  if (serviceDate.getDay() === 0 || isKoreanHoliday(serviceDate)) {
    return 'holiday';
  }
  if (serviceDate.getDay() === 6) {
    return 'saturday';
  }
  return 'weekday';
}

function getServiceMinute(now = new Date()) {
  let hour = now.getHours();
  if (hour < 3) {
    hour += 24;
  }
  return hour * 60 + now.getMinutes();
}

function formatServiceMinute(totalMinutes) {
  if (!Number.isFinite(totalMinutes)) {
    return '--:--';
  }
  const hour24 = Math.floor(totalMinutes / 60) % 24;
  const hour = hour24 % 12 || 12;
  const minute = totalMinutes % 60;
  return `${hour}:${String(minute).padStart(2, '0')}`;
}

function getServiceHourMinuteParts(totalMinutes) {
  if (!Number.isFinite(totalMinutes)) {
    return { hour: '--', minute: '--' };
  }
  const hour24 = Math.floor(totalMinutes / 60) % 24;
  const hour = hour24 % 12 || 12;
  return {
    hour: String(hour),
    minute: String(totalMinutes % 60).padStart(2, '0')
  };
}

function renderNextTrainTable(upcoming) {
  if (!els.nextTrainTable) {
    return;
  }

  const rows = Array.from({ length: 3 }, (_, index) => {
    const minute = upcoming[index];
    const hasTime = Number.isFinite(minute);
    const placeholderClass = hasTime ? '' : ' next-train-table-placeholder';
    const timeText = hasTime ? formatServiceMinute(minute) : '--:--';

    return `
      <div class="next-train-table-row">
        <div class="next-train-table-order${placeholderClass}">${index + 1}번째</div>
        <div class="next-train-table-divider"></div>
        <div class="next-train-table-time${placeholderClass}">${timeText}</div>
      </div>
    `;
  }).join('');

  const nextHtml = `
    <div class="next-train-table-body">${rows}</div>
  `;
  if (els.nextTrainTable.innerHTML !== nextHtml) {
    els.nextTrainTable.innerHTML = nextHtml;
  }
}

function addTimetableRuntimeError(type, message) {
  const last = state.timetableRuntimeErrors[state.timetableRuntimeErrors.length - 1];
  if (last && last.type === type && last.message === message) {
    return;
  }
  state.timetableRuntimeErrors = [
    ...state.timetableRuntimeErrors,
    {
      at: new Date().toISOString(),
      type,
      message
    }
  ].slice(-5);
}

function clearNextTrainWidget() {
  if (els.nextTrainWidget) {
    els.nextTrainWidget.classList.add('hidden');
  }
  els.nextTrainTable?.classList.add('hidden');
}

function getSelectedStationCache() {
  const settings = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable);
  if (!settings.stationCode) {
    return null;
  }
  return state.timetableCache?.stations?.[settings.stationCode] || null;
}

function isTimetableCacheFresh(cache) {
  const updatedAt = Date.parse(cache?.updatedAt || '');
  return Number.isFinite(updatedAt) && Date.now() - updatedAt <= TIMETABLE_MAX_AGE_MS;
}

function updateNextTrainWidget() {
  try {
    if (!isSidebarWidgetVisible('trainSchedule')) {
      clearNextTrainWidget();
      renderTimetableSettingsStatus();
      return;
    }

    const settings = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable);
    if (!settings.stationCode) {
      clearNextTrainWidget();
      renderTimetableSettingsStatus();
      return;
    }
    const stationCache = getSelectedStationCache();
    if (!stationCache || state.timetableRefreshFailed || !isTimetableCacheFresh(stationCache)) {
      clearNextTrainWidget();
      if (!stationCache) {
        addTimetableRuntimeError('선택한 역의 시간표 캐시 없음', `${settings.stationName} 캐시가 없습니다.`);
      }
      renderTimetableSettingsStatus();
      return;
    }

    const dayKey = getServiceDayKey();
    const serviceMinute = getServiceMinute();
    const list = stationCache.schedules?.[dayKey]?.[directionKey(settings.direction)];
    if (!Array.isArray(list) || !list.length) {
      clearNextTrainWidget();
      addTimetableRuntimeError('상행/하행 시간표 파싱 실패', `${settings.stationName} ${settings.direction} 시간표가 비어 있습니다.`);
      renderTimetableSettingsStatus();
      return;
    }

    const upcoming = list
      .filter((minute) => Number.isFinite(minute) && minute > serviceMinute)
      .sort((a, b) => a - b);

    if (!upcoming.length) {
      els.nextTrainPrimary.textContent = '운행 종료';
      els.nextTrainSecondary.textContent = '';
      els.nextTrainSecondary.classList.add('hidden');
      els.nextTrainTable?.classList.add('hidden');
      els.nextTrainPrimary.classList.remove('hidden');
      els.nextTrainWidget.classList.remove('hidden');
      renderTimetableSettingsStatus();
      return;
    }

    if (settings.displayFormat === 'table') {
      els.nextTrainPrimary.classList.add('hidden');
      els.nextTrainSecondary.classList.add('hidden');
      renderNextTrainTable(upcoming);
      els.nextTrainTable?.classList.remove('hidden');
      els.nextTrainWidget.classList.remove('hidden');
      renderTimetableSettingsStatus();
      return;
    }

    els.nextTrainTable?.classList.add('hidden');
    els.nextTrainPrimary.classList.remove('hidden');
    const first = upcoming[0];
    const second = upcoming[1];
    const minutesLeft = first - serviceMinute;
    els.nextTrainPrimary.innerHTML = `
      <span class="next-train-time">${formatServiceMinute(first)}</span>
      <span class="next-train-dot">·</span>
      <span class="next-train-left">${minutesLeft}분 후</span>
    `;
    if (Number.isFinite(second)) {
      els.nextTrainSecondary.textContent = `다음 ${formatServiceMinute(second)} · ${second - serviceMinute}분 후`;
      els.nextTrainSecondary.classList.remove('hidden');
    } else {
      els.nextTrainSecondary.textContent = '';
      els.nextTrainSecondary.classList.add('hidden');
    }
    els.nextTrainWidget.classList.remove('hidden');
    renderTimetableSettingsStatus();
  } catch (err) {
    clearNextTrainWidget();
    addTimetableRuntimeError('다음 열차 계산 중 예외 발생', err.message || '알 수 없는 오류');
    renderTimetableSettingsStatus();
  }
}

async function ensureTimetableCacheLoaded() {
  if (state.timetableCache) {
    return;
  }
  state.timetableCache = await window.desktopAPI.getTimetableCache();
  renderTimetableSettingsStatus();
}

async function refreshTimetableInBackground(syncGeneration = state.timetableSyncGeneration) {
  if (isAutomaticWorkSuspended()) {
    return;
  }
  const settings = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable);
  if (!settings.stationCode || !isSidebarWidgetVisible('trainSchedule')) {
    return;
  }

  const requestStationCode = settings.stationCode;
  let requestPromise = state.timetableDataRefreshPromise;
  if (requestPromise && state.timetableDataRefreshStationCode !== requestStationCode) {
    try {
      await requestPromise;
    } catch (_) {}
    const currentStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
    if (syncGeneration !== state.timetableSyncGeneration
      || currentStationCode !== requestStationCode
      || isAutomaticWorkSuspended()
      || !isSidebarWidgetVisible('trainSchedule')) {
      return;
    }
    return refreshTimetableInBackground(syncGeneration);
  }
  if (!requestPromise || state.timetableDataRefreshStationCode !== requestStationCode) {
    requestPromise = window.desktopAPI.refreshTimetable(settings);
    state.timetableDataRefreshPromise = requestPromise;
    state.timetableDataRefreshStationCode = requestStationCode;
    state.timetableDataRefreshInFlight = true;
  }

  try {
    const result = await requestPromise;
    const currentStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
    if (syncGeneration !== state.timetableSyncGeneration || currentStationCode !== requestStationCode) {
      return;
    }
    state.timetableCache = result?.cache || state.timetableCache;
    const hasUsableCache = isTimetableCacheFresh(getSelectedStationCache());
    state.timetableRefreshFailed = !result?.ok && !hasUsableCache;
    els.nextTrainWidget?.classList.toggle('widget-runtime-hidden', state.timetableRefreshFailed);
    if (result?.ok) {
      state.timetableRuntimeErrors = [];
    } else {
      addTimetableRuntimeError('시간표 자동 갱신 실패', result?.error || '기존 시간표를 사용합니다.');
    }
  } catch (err) {
    const currentStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
    if (syncGeneration !== state.timetableSyncGeneration || currentStationCode !== requestStationCode) {
      return;
    }
    const hasUsableCache = isTimetableCacheFresh(getSelectedStationCache());
    state.timetableRefreshFailed = !hasUsableCache;
    els.nextTrainWidget?.classList.toggle('widget-runtime-hidden', state.timetableRefreshFailed);
    addTimetableRuntimeError('시간표 자동 갱신 실패', err.message || '알 수 없는 오류');
  } finally {
    if (state.timetableDataRefreshPromise === requestPromise) {
      state.timetableDataRefreshPromise = null;
      state.timetableDataRefreshStationCode = '';
      state.timetableDataRefreshInFlight = false;
    }
    const currentStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
    if (syncGeneration === state.timetableSyncGeneration && currentStationCode === requestStationCode) {
      updateNextTrainWidget();
    }
  }
}

function syncTimetableUpdates() {
  const syncGeneration = state.timetableSyncGeneration + 1;
  state.timetableSyncGeneration = syncGeneration;
  if (state.timetableTimer) {
    clearInterval(state.timetableTimer);
    state.timetableTimer = null;
  }
  if (state.timetableDataRefreshTimer) {
    clearInterval(state.timetableDataRefreshTimer);
    state.timetableDataRefreshTimer = null;
  }

  if (isAutomaticWorkSuspended()) {
    scheduleMaintenanceResume();
    renderTimetableSettingsStatus();
    return;
  }

  if (!isSidebarWidgetVisible('trainSchedule')) {
    clearNextTrainWidget();
    renderTimetableSettingsStatus();
    return;
  }

  if (!isStationSelectedInConfig(state.draftConfig)) {
    clearNextTrainWidget();
    renderTimetableSettingsStatus();
    return;
  }

  const syncStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
  ensureTimetableCacheLoaded()
    .then(() => {
      const currentStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
      if (syncGeneration !== state.timetableSyncGeneration || currentStationCode !== syncStationCode) {
        return;
      }
      if (!isSidebarWidgetVisible('trainSchedule')) {
        clearNextTrainWidget();
        return;
      }
      updateNextTrainWidget();
      state.timetableTimer = setInterval(() => {
        if (syncGeneration === state.timetableSyncGeneration) {
          updateNextTrainWidget();
        }
      }, 30 * 1000);
      refreshTimetableInBackground(syncGeneration);
      state.timetableDataRefreshTimer = setInterval(() => {
        if (syncGeneration === state.timetableSyncGeneration) {
          refreshTimetableInBackground(syncGeneration);
        }
      }, 6 * 60 * 60 * 1000);
    })
    .catch((err) => {
      if (syncGeneration !== state.timetableSyncGeneration) {
        return;
      }
      addTimetableRuntimeError('시간표 캐시 로드 실패', err.message || '알 수 없는 오류');
      clearNextTrainWidget();
      renderTimetableSettingsStatus();
    });
}

function getTimetableLogs() {
  const persistedLogs = Array.isArray(state.timetableCache?.errors) ? state.timetableCache.errors : [];
  return [...persistedLogs, ...state.timetableRuntimeErrors].slice(-5);
}

function renderTimetableSettingsStatus() {
  const stationSelected = isStationSelectedInConfig(state.draftConfig);
  if (els.timetableLastUpdated) {
    if (!stationSelected) {
      els.timetableLastUpdated.textContent = '시간표 마지막 갱신: 현재 역을 선택해 주세요.';
    } else {
      const stationCache = getSelectedStationCache();
      els.timetableLastUpdated.textContent = `시간표 마지막 갱신: ${formatDateTime(stationCache?.updatedAt || state.timetableCache?.updatedAt)}`;
    }
  }

  if (els.timetableErrorLog) {
    if (!stationSelected) {
      els.timetableErrorLog.textContent = '현재 역 선택 필요';
      return;
    }
    const logs = getTimetableLogs();
    if (!logs.length) {
      els.timetableErrorLog.textContent = '오류 없음';
    } else {
      els.timetableErrorLog.innerHTML = logs.map((log) => {
        const time = formatHourMinute(log.at);
        return `<div>${escapeHtml(time)} · ${escapeHtml(log.type)} · ${escapeHtml(log.message)}</div>`;
      }).join('');
    }
  }
}

function updateStatusToast() {
  if (!els.weatherUpdateStatus) {
    return;
  }

  const parts = [];
  if (isAutomaticWorkSuspended()) {
    parts.push(`자동 작업 보류 (${getUnavailableWindowLabel(getDraftMaintenanceSettings())})`);
  }

  if (isSidebarWidgetShown('weather')) {
    if (state.weatherLastUpdatedAt && state.weatherLastErrorAt) {
      parts.push(`날씨 갱신 실패 · ${formatHourMinute(state.weatherLastUpdatedAt)} 자료 표시 중`);
    } else {
      parts.push(state.weatherLastUpdatedAt
        ? `날씨 갱신 (${formatHourMinute(state.weatherLastUpdatedAt)})`
        : '날씨 갱신 대기 중');
    }
  }

  if (state.smssLastPostAt) {
    parts.push(`웹 POST 성공 (${formatHourMinuteSecond(state.smssLastPostAt)})`);
  } else if (isSmssPostWatchTargetActive()) {
    parts.push('웹 POST 대기 중');
  }

  if (isSidebarWidgetVisible('trainSchedule')) {
    const stationCache = getSelectedStationCache();
    parts.push(stationCache?.updatedAt
      ? `시간표 갱신 (${formatHourMinute(stationCache.updatedAt)})`
      : '시간표 갱신 없음');
  }

  els.weatherUpdateStatus.textContent = parts.join(' / ');
}

function showStatusOverride(message) {
  if (!els.weatherUpdateStatus) {
    return;
  }
  clearTimeout(state.statusOverrideTimer);
  els.weatherUpdateStatus.textContent = message;
  markUserActive();
  state.statusOverrideTimer = setTimeout(updateStatusToast, 6000);
}

function showAppToast(message, { tone = 'success', duration = 3200 } = {}) {
  if (!els.appToast) {
    return;
  }
  clearTimeout(state.appToastTimer);
  els.appToast.textContent = message;
  els.appToast.dataset.tone = tone;
  els.appToast.classList.remove('hidden');
  state.appToastTimer = setTimeout(() => {
    els.appToast.classList.add('hidden');
  }, duration);
}

async function refreshTimetableManually() {
  if (!isSidebarWidgetVisible('trainSchedule')) {
    return;
  }

  const settings = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable);
  if (!settings.stationCode) {
    enforceRequiredStationSelection('현재 역을 먼저 선택하고 저장해 주세요.');
    return;
  }
  const originalText = els.btnRefreshTimetable.textContent;
  const requestGeneration = state.timetableSyncGeneration;
  const requestStationCode = settings.stationCode;
  els.btnRefreshTimetable.disabled = true;
  els.btnRefreshTimetable.textContent = '갱신 중...';

  let requestPromise = null;
  try {
    if (state.timetableDataRefreshPromise) {
      try {
        await state.timetableDataRefreshPromise;
      } catch (_) {}
    }
    let currentStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
    if (requestGeneration !== state.timetableSyncGeneration || currentStationCode !== requestStationCode) {
      return;
    }
    requestPromise = window.desktopAPI.refreshTimetable(settings);
    state.timetableDataRefreshPromise = requestPromise;
    state.timetableDataRefreshStationCode = requestStationCode;
    state.timetableDataRefreshInFlight = true;
    const result = await requestPromise;
    currentStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
    if (requestGeneration !== state.timetableSyncGeneration || currentStationCode !== requestStationCode) {
      return;
    }
    state.timetableCache = result?.cache || state.timetableCache;
    const hasUsableCache = isTimetableCacheFresh(getSelectedStationCache());
    if (result?.ok) {
      state.timetableRefreshFailed = false;
      els.nextTrainWidget?.classList.remove('widget-runtime-hidden');
      state.timetableRuntimeErrors = [];
      showStatusOverride(`시간표 갱신 (${formatHourMinute(new Date())})`);
    } else {
      state.timetableRefreshFailed = !hasUsableCache;
      els.nextTrainWidget?.classList.toggle('widget-runtime-hidden', state.timetableRefreshFailed);
      addTimetableRuntimeError('시간표 갱신 요청 실패', result?.error || '설정에서 오류 확인');
      showStatusOverride(hasUsableCache
        ? '시간표 갱신 실패 · 기존 시간표 표시 중'
        : '시간표 갱신 실패 · 설정에서 오류 확인');
    }
    updateNextTrainWidget();
    renderTimetableSettingsStatus();
  } catch (err) {
    const currentStationCode = normalizeTimetableSettings(state.draftConfig?.sidebar?.timetable).stationCode;
    if (requestGeneration === state.timetableSyncGeneration && currentStationCode === requestStationCode) {
      const hasUsableCache = isTimetableCacheFresh(getSelectedStationCache());
      state.timetableRefreshFailed = !hasUsableCache;
      els.nextTrainWidget?.classList.toggle('widget-runtime-hidden', state.timetableRefreshFailed);
      addTimetableRuntimeError('시간표 갱신 요청 실패', err.message || '알 수 없는 오류');
      showStatusOverride(hasUsableCache
        ? '시간표 갱신 실패 · 기존 시간표 표시 중'
        : '시간표 갱신 실패 · 설정에서 오류 확인');
      updateNextTrainWidget();
      renderTimetableSettingsStatus();
    }
  } finally {
    if (requestPromise && state.timetableDataRefreshPromise === requestPromise) {
      state.timetableDataRefreshPromise = null;
      state.timetableDataRefreshStationCode = '';
      state.timetableDataRefreshInFlight = false;
    }
    els.btnRefreshTimetable.disabled = false;
    els.btnRefreshTimetable.textContent = originalText;
  }
}

function getMultiWidgetSettings() {
  return normalizeMultiWidgetSettings(state.draftConfig?.sidebar?.multiWidget);
}

function isMultiInfoWidgetEnabled() {
  return isSidebarWidgetVisible('multiInfo');
}

function isMultiWidgetItemEnabled(itemId) {
  return isMultiInfoWidgetEnabled() && getMultiWidgetSettings().enabledItems.includes(itemId);
}

function shouldUseSolarTermData() {
  return isSidebarWidgetVisible('solarTerm') || isMultiWidgetItemEnabled('solarTerm');
}

function shouldUseDailyAdviceData() {
  return isSidebarWidgetVisible('dailyAdvice') || isMultiWidgetItemEnabled('dailyAdvice');
}

function clearMultiInfoWidget() {
  els.multiInfoWidget?.classList.add('hidden');
  if (els.multiInfoContent) {
    els.multiInfoContent.innerHTML = '';
    els.multiInfoContent.className = 'multi-info-content';
  }
  state.multiInfoRenderKey = '';
}

function renderMultiSolarTermPane() {
  const info = getSolarTermDisplayInfo();
  const title = info?.title || '오늘의 절기';
  const primary = info?.primary || '절기 정보 확인 중';
  const dateText = info?.dateText || '';
  const description = info?.description || '잠시 후 표시됩니다.';

  return `
    <div class="multi-info-pane multi-info-solar-pane" data-multi-pane="solarTerm">
      <div class="multi-info-kicker">${escapeHtml(title)}</div>
      <div class="multi-info-primary">${escapeHtml(primary)}</div>
      ${dateText ? `<div class="multi-info-date">${escapeHtml(dateText)}</div>` : ''}
      <div class="multi-info-description">${escapeHtml(description)}</div>
    </div>
  `;
}

function normalizeAdviceForDisplay(advice = fallbackDailyAdvice) {
  const message = typeof advice.message === 'string' && advice.message.trim()
    ? advice.message.trim()
    : fallbackDailyAdvice.message;
  return {
    message,
    author: typeof advice.author === 'string' ? advice.author.trim() : '',
    authorProfile: typeof advice.authorProfile === 'string' ? advice.authorProfile.trim() : ''
  };
}

function renderMultiDailyAdvicePane() {
  const advice = normalizeAdviceForDisplay(state.dailyAdviceData || fallbackDailyAdvice);
  const authorHtml = advice.author
    ? `<div class="multi-info-advice-author">
        <span class="multi-info-advice-author-name">${escapeHtml(advice.author)}</span>
        ${advice.authorProfile ? `<span class="multi-info-advice-author-profile">${escapeHtml(advice.authorProfile)}</span>` : ''}
      </div>`
    : '';

  return `
    <div class="multi-info-pane multi-info-advice-pane" data-multi-pane="dailyAdvice">
      <div class="multi-info-kicker">오늘의 한마디</div>
      <div class="multi-info-advice-message">${escapeHtml(advice.message)}</div>
      ${authorHtml}
    </div>
  `;
}

function getMultiInfoPanes() {
  if (!isMultiInfoWidgetEnabled()) {
    return [];
  }

  return getMultiWidgetSettings().enabledItems
    .map((itemId) => {
      if (itemId === 'solarTerm') {
        if (!getSolarTermDisplayInfo()) {
          return null;
        }
        return { id: itemId, html: renderMultiSolarTermPane() };
      }
      if (itemId === 'dailyAdvice') {
        if (!state.dailyAdviceData) {
          return null;
        }
        return { id: itemId, html: renderMultiDailyAdvicePane() };
      }
      return null;
    })
    .filter(Boolean);
}

function fitMultiInfoAdviceLayout() {
  const widget = els.multiInfoWidget;
  const message = widget?.querySelector('.multi-info-advice-message');
  const author = widget?.querySelector('.multi-info-advice-author');
  const profile = widget?.querySelector('.multi-info-advice-author-profile');
  if (!widget || !message) {
    return;
  }

  widget.classList.remove('message-only');
  message.style.removeProperty('font-size');
  author?.classList.remove('hidden');
  profile?.classList.remove('hidden');

  const messageClipped = () => message.scrollHeight > message.clientHeight + 1;
  const authorClipped = () => !!author
    && !author.classList.contains('hidden')
    && (author.scrollWidth > author.clientWidth + 1 || author.scrollHeight > author.clientHeight + 1);
  const overflows = () => widget.scrollHeight > widget.clientHeight + 1
    || messageClipped()
    || authorClipped();
  const shrinkMessageToFit = () => {
    let fontSize = Number.parseFloat(getComputedStyle(message).fontSize);
    if (!Number.isFinite(fontSize) || fontSize <= 0) {
      fontSize = 22;
    }

    while (overflows() && fontSize > 15) {
      fontSize -= 1;
      message.style.fontSize = `${fontSize}px`;
    }
  };

  if (profile && overflows()) {
    profile.classList.add('hidden');
  }
  if (author && overflows()) {
    author.classList.add('hidden');
    widget.classList.add('message-only');
  }
  if (overflows()) {
    shrinkMessageToFit();
  }
}

function renderMultiInfoWidget(options = {}) {
  const { animate = true, force = false } = options;
  const panes = getMultiInfoPanes();
  if (!els.multiInfoWidget || !els.multiInfoContent || panes.length === 0) {
    clearMultiInfoWidget();
    return;
  }

  state.multiInfoActiveIndex %= panes.length;
  const settings = getMultiWidgetSettings();
  const activePane = panes[state.multiInfoActiveIndex];
  const renderKey = `${activePane.id}|${settings.transition}|${activePane.html}`;
  if (!force && state.multiInfoRenderKey === renderKey && !els.multiInfoWidget.classList.contains('hidden')) {
    fitMultiInfoAdviceLayout();
    return;
  }

  els.multiInfoWidget.classList.remove('hidden', 'message-only');
  els.multiInfoWidget.dataset.activePane = activePane.id;
  els.multiInfoContent.className = 'multi-info-content';
  els.multiInfoContent.innerHTML = activePane.html;
  state.multiInfoRenderKey = renderKey;
  if (animate && settings.transition !== 'none') {
    void els.multiInfoContent.offsetWidth;
    els.multiInfoContent.classList.add(`multi-info-anim-${settings.transition}`);
  }
  fitMultiInfoAdviceLayout();
}

function syncMultiInfoWidget() {
  if (isAutomaticWorkSuspended()) {
    if (state.multiInfoTimer) {
      clearInterval(state.multiInfoTimer);
      state.multiInfoTimer = null;
    }
    state.multiInfoTimerKey = '';
    scheduleMaintenanceResume();
    return;
  }

  const panes = getMultiInfoPanes();
  if (panes.length === 0) {
    if (state.multiInfoTimer) {
      clearInterval(state.multiInfoTimer);
      state.multiInfoTimer = null;
    }
    state.multiInfoTimerKey = '';
    clearMultiInfoWidget();
    return;
  }

  if (state.multiInfoActiveIndex >= panes.length) {
    state.multiInfoActiveIndex = 0;
  }
  renderMultiInfoWidget({ animate: false });

  if (panes.length <= 1) {
    if (state.multiInfoTimer) {
      clearInterval(state.multiInfoTimer);
      state.multiInfoTimer = null;
    }
    state.multiInfoTimerKey = '';
    return;
  }

  const settings = getMultiWidgetSettings();
  const timerKey = `${panes.map((pane) => pane.id).join(',')}|${settings.intervalSeconds}`;
  if (state.multiInfoTimer && state.multiInfoTimerKey === timerKey) {
    return;
  }

  if (state.multiInfoTimer) {
    clearInterval(state.multiInfoTimer);
    state.multiInfoTimer = null;
  }
  state.multiInfoTimerKey = timerKey;
  state.multiInfoTimer = setInterval(() => {
    const currentPanes = getMultiInfoPanes();
    if (currentPanes.length === 0) {
      clearInterval(state.multiInfoTimer);
      state.multiInfoTimer = null;
      state.multiInfoTimerKey = '';
      clearMultiInfoWidget();
      return;
    }
    state.multiInfoActiveIndex = (state.multiInfoActiveIndex + 1) % currentPanes.length;
    renderMultiInfoWidget({ animate: true });
  }, settings.intervalSeconds * 1000);
}

function clearSolarTermWidget() {
  els.solarTermWidget?.classList.add('hidden');
  els.solarTermWidget?.classList.add('widget-runtime-hidden');
}

function getCachedSolarTerms() {
  return Object.values(state.solarTermYears)
    .flatMap((cache) => Array.isArray(cache?.terms) ? cache.terms : [])
    .filter((term) => term?.date && term?.name && solarTermDescriptions[term.name])
    .sort((a, b) => a.date.localeCompare(b.date));
}

function getSolarTermDisplayInfo(now = new Date()) {
  const todayKey = formatLocalDateKey(now);
  const terms = getCachedSolarTerms();
  const todayTerm = terms.find((term) => term.date === todayKey);
  if (todayTerm) {
    return {
      title: '오늘의 절기',
      primary: todayTerm.name,
      dateText: formatKoreanMonthDay(todayTerm.date),
      description: normalizeSolarTermDescription(solarTermDescriptions[todayTerm.name])
    };
  }

  const nextTerm = terms.find((term) => term.date > todayKey);
  if (!nextTerm) {
    return null;
  }

  return {
    title: '다가오는 절기',
    primary: nextTerm.name,
    dateText: formatKoreanMonthDay(nextTerm.date),
    description: normalizeSolarTermDescription(solarTermDescriptions[nextTerm.name])
  };
}

function renderSolarTermWidget() {
  const info = getSolarTermDisplayInfo();
  if (!isSidebarWidgetVisible('solarTerm')) {
    clearSolarTermWidget();
    return !!info;
  }

  if (!info) {
    clearSolarTermWidget();
    return false;
  }

  if (els.solarTermTitle) {
    els.solarTermTitle.textContent = info.title;
  }
  if (els.solarTermPrimary) {
    els.solarTermPrimary.textContent = info.primary;
  }
  if (els.solarTermDate) {
    els.solarTermDate.textContent = info.dateText || '';
  }
  if (els.solarTermDescription) {
    els.solarTermDescription.textContent = info.description;
  }
  els.solarTermWidget?.classList.remove('hidden');
  els.solarTermWidget?.classList.remove('widget-runtime-hidden');
  return true;
}

async function loadSolarTermYearFromCache(year) {
  if (state.solarTermYears[year]) {
    return state.solarTermYears[year];
  }

  const result = await window.desktopAPI.getSolarTermsYear(year);
  if (result?.cache?.terms?.length) {
    state.solarTermYears[year] = result.cache;
    return result.cache;
  }
  return null;
}

async function refreshSolarTermYearInBackground(year) {
  if (!shouldUseSolarTermData()) {
    return;
  }

  const result = await window.desktopAPI.refreshSolarTermsYear(year);
  if (!shouldUseSolarTermData()) {
    return;
  }

  if (result?.cache?.terms?.length) {
    state.solarTermYears[year] = result.cache;
    renderSolarTermWidget();
    syncMultiInfoWidget();
  }
}

async function loadSolarTermWidget() {
  if (state.solarTermLoading || !shouldUseSolarTermData()) {
    return;
  }

  state.solarTermLoading = true;
  const year = new Date().getFullYear();
  try {
    await loadSolarTermYearFromCache(year);
    if (!renderSolarTermWidget()) {
      await loadSolarTermYearFromCache(year + 1);
      renderSolarTermWidget();
    }
    syncMultiInfoWidget();

    refreshSolarTermYearInBackground(year).catch(() => {});
    const hasFutureThisYear = (state.solarTermYears[year]?.terms || []).some((term) => term.date >= formatLocalDateKey());
    if (!hasFutureThisYear) {
      refreshSolarTermYearInBackground(year + 1).catch(() => {});
    }
  } finally {
    state.solarTermLoading = false;
  }
}

function syncSolarTermUpdates() {
  if (isAutomaticWorkSuspended()) {
    if (state.solarTermTimer) {
      clearInterval(state.solarTermTimer);
      state.solarTermTimer = null;
    }
    scheduleMaintenanceResume();
    return;
  }

  if (!shouldUseSolarTermData()) {
    if (state.solarTermTimer) {
      clearInterval(state.solarTermTimer);
      state.solarTermTimer = null;
    }
    clearSolarTermWidget();
    syncMultiInfoWidget();
    return;
  }

  if (!state.solarTermTimer) {
    state.solarTermTimer = setInterval(loadSolarTermWidget, 6 * 60 * 60 * 1000);
  }
  loadSolarTermWidget();
}

function clearDailyAdviceWidget({ clearData = false } = {}) {
  if (clearData) {
    state.dailyAdviceData = null;
  }
  els.dailyAdviceWidget?.classList.add('hidden');
  if (clearData) {
    els.dailyAdviceWidget?.classList.add('widget-runtime-hidden');
  }
}

function dailyAdviceOverflows() {
  const widget = els.dailyAdviceWidget;
  if (!widget) {
    return false;
  }
  return widget.scrollHeight > widget.clientHeight + 1;
}

function dailyAdviceMessageClipped() {
  const message = els.dailyAdviceMessage;
  if (!message) {
    return false;
  }
  return message.scrollHeight > message.clientHeight + 1;
}

function dailyAdviceAuthorClipped() {
  const author = els.dailyAdviceAuthor;
  if (!author || author.classList.contains('hidden')) {
    return false;
  }
  return author.scrollWidth > author.clientWidth + 1 || author.scrollHeight > author.clientHeight + 1;
}

function getDailyAdviceMessageLineHeight() {
  if (!els.dailyAdviceMessage) {
    return 0;
  }
  const styles = getComputedStyle(els.dailyAdviceMessage);
  const lineHeight = Number.parseFloat(styles.lineHeight);
  if (Number.isFinite(lineHeight) && lineHeight > 0) {
    return lineHeight;
  }
  const fontSize = Number.parseFloat(styles.fontSize);
  return Number.isFinite(fontSize) && fontSize > 0 ? fontSize * 1.42 : 0;
}

function fitDailyAdviceMessageOnly() {
  const widget = els.dailyAdviceWidget;
  const message = els.dailyAdviceMessage;
  if (!widget || !message) {
    return;
  }

  widget.classList.add('message-only');
  const lineHeight = getDailyAdviceMessageLineHeight();
  const title = widget.querySelector('.daily-advice-title');
  const titleHeight = title ? title.getBoundingClientRect().height : 0;
  const styles = getComputedStyle(widget);
  const verticalPadding = Number.parseFloat(styles.paddingTop) + Number.parseFloat(styles.paddingBottom);
  const gap = Number.parseFloat(styles.rowGap || styles.gap) || 0;
  const availableHeight = Math.max(0, widget.clientHeight - verticalPadding - titleHeight - gap);
  const maxLines = lineHeight > 0 ? Math.max(1, Math.floor(availableHeight / lineHeight)) : 4;
  message.style.setProperty('--daily-advice-message-lines', String(maxLines));
}

function fitDailyAdviceLayout({ author, authorProfile }) {
  const widget = els.dailyAdviceWidget;
  if (!widget) {
    return;
  }

  widget.classList.remove('message-only');
  els.dailyAdviceMessage?.style.removeProperty('--daily-advice-message-lines');

  const hasAuthor = !!author;
  const hasProfile = !!authorProfile;
  els.dailyAdviceAuthor?.classList.toggle('hidden', !hasAuthor);
  els.dailyAdviceAuthorName?.classList.toggle('hidden', !hasAuthor);
  els.dailyAdviceAuthorProfile?.classList.toggle('hidden', !hasProfile);

  if ((dailyAdviceOverflows() || dailyAdviceMessageClipped() || dailyAdviceAuthorClipped()) && hasProfile) {
    els.dailyAdviceAuthorProfile?.classList.add('hidden');
  }

  if ((dailyAdviceOverflows() || dailyAdviceMessageClipped() || dailyAdviceAuthorClipped()) && hasAuthor) {
    els.dailyAdviceAuthor?.classList.add('hidden');
    fitDailyAdviceMessageOnly();
  }
}

function renderDailyAdviceWidget(advice = fallbackDailyAdvice) {
  const normalizedAdvice = normalizeAdviceForDisplay(advice);
  state.dailyAdviceData = normalizedAdvice;
  if (!isSidebarWidgetVisible('dailyAdvice')) {
    clearDailyAdviceWidget();
    syncMultiInfoWidget();
    return;
  }

  if (els.dailyAdviceMessage) {
    els.dailyAdviceMessage.textContent = normalizedAdvice.message;
  }

  if (els.dailyAdviceAuthorName) {
    els.dailyAdviceAuthorName.textContent = normalizedAdvice.author;
  }
  if (els.dailyAdviceAuthorProfile) {
    els.dailyAdviceAuthorProfile.textContent = normalizedAdvice.authorProfile;
  }

  if (els.dailyAdviceWidget) {
    els.dailyAdviceWidget.dataset.author = normalizedAdvice.author;
    els.dailyAdviceWidget.dataset.authorProfile = normalizedAdvice.authorProfile;
    els.dailyAdviceWidget.classList.remove('hidden');
    els.dailyAdviceWidget.classList.remove('widget-runtime-hidden');
  }
  fitDailyAdviceLayout({ author: normalizedAdvice.author, authorProfile: normalizedAdvice.authorProfile });
  syncMultiInfoWidget();
}

async function loadDailyAdvice(forceRefresh = false) {
  if (state.adviceLoading || !shouldUseDailyAdviceData()) {
    return null;
  }
  if (!forceRefresh && state.adviceRetryNotBeforeAt > Date.now()) {
    return null;
  }

  state.adviceLoading = true;
  try {
    const result = await window.desktopAPI.getDailyAdvice(forceRefresh);
    if (!shouldUseDailyAdviceData()) {
      clearDailyAdviceWidget();
      syncMultiInfoWidget();
      return null;
    }
    if (result?.advice && (result.ok || result.fromCache)) {
      renderDailyAdviceWidget(result.advice);
      if (result.ok) {
        state.adviceRetryNotBeforeAt = 0;
        return true;
      }
      state.adviceRetryNotBeforeAt = Date.now() + DAILY_ADVICE_RETRY_MS;
      return false;
    } else {
      if (!state.dailyAdviceData && result?.advice?.message) {
        renderDailyAdviceWidget(result.advice);
      }
      state.adviceRetryNotBeforeAt = Date.now() + DAILY_ADVICE_RETRY_MS;
      return false;
    }
  } catch (_) {
    if (!state.dailyAdviceData) {
      renderDailyAdviceWidget(fallbackDailyAdvice);
    }
    state.adviceRetryNotBeforeAt = Date.now() + DAILY_ADVICE_RETRY_MS;
    return false;
  } finally {
    state.adviceLoading = false;
  }
}

function getNextAdviceRefreshDelay(now = new Date()) {
  const next = new Date(now);
  next.setHours(4, 0, 0, 0);
  if (next <= now) {
    next.setDate(next.getDate() + 1);
  }
  return Math.max(1000, next.getTime() - now.getTime());
}

function scheduleNextDailyAdviceRefresh(delayOverrideMs = null) {
  if (state.adviceTimer) {
    clearTimeout(state.adviceTimer);
    state.adviceTimer = null;
  }

  if (isAutomaticWorkSuspended()) {
    scheduleMaintenanceResume();
    return;
  }

  if (!shouldUseDailyAdviceData()) {
    return;
  }

  const retryDelayMs = Math.max(0, state.adviceRetryNotBeforeAt - Date.now());
  const requestedDelayMs = Number.isFinite(delayOverrideMs) && delayOverrideMs > 0
    ? delayOverrideMs
    : null;
  const delayMs = retryDelayMs > 0
    ? Math.max(retryDelayMs, requestedDelayMs || 0)
    : (requestedDelayMs || getNextAdviceRefreshDelay());
  state.adviceTimer = setTimeout(async () => {
    state.adviceTimer = null;
    const refreshed = await loadDailyAdvice(true);
    scheduleNextDailyAdviceRefresh(refreshed === false ? DAILY_ADVICE_RETRY_MS : null);
  }, delayMs);
}

function syncDailyAdviceUpdates() {
  if (isAutomaticWorkSuspended()) {
    if (state.adviceTimer) {
      clearTimeout(state.adviceTimer);
      state.adviceTimer = null;
    }
    scheduleMaintenanceResume();
    return;
  }

  if (!shouldUseDailyAdviceData()) {
    if (state.adviceTimer) {
      clearTimeout(state.adviceTimer);
      state.adviceTimer = null;
    }
    clearDailyAdviceWidget();
    syncMultiInfoWidget();
    return;
  }

  loadDailyAdvice(false).then((refreshed) => {
    if (refreshed === false && shouldUseDailyAdviceData()) {
      scheduleNextDailyAdviceRefresh(DAILY_ADVICE_RETRY_MS);
    }
  });
  scheduleNextDailyAdviceRefresh();
}

function refitDailyAdviceLayout() {
  const widget = els.dailyAdviceWidget;
  if (!widget || widget.classList.contains('hidden')) {
    return;
  }
  fitDailyAdviceLayout({
    author: widget.dataset.author || '',
    authorProfile: widget.dataset.authorProfile || ''
  });
}

function renderAirQuality(currentAir = {}) {
  if (!els.weatherAirQuality) {
    return;
  }

  const airQuality = getKoreanAirQuality(currentAir.pm2_5, currentAir.pm10);
  els.weatherAirQuality.textContent = airQuality.representative;
}

function getTemperatureDisplayOrder(month = new Date().getMonth() + 1) {
  // Warm months prioritize the day's high first; cold months put the low first for morning/freeze checks.
  const normalizedMonth = Number.parseInt(month, 10);
  return normalizedMonth >= 4 && normalizedMonth <= 10
    ? ['high', 'low']
    : ['low', 'high'];
}

function applyTemperatureDisplayOrder(month = new Date().getMonth() + 1) {
  const range = els.weatherHigh?.parentElement;
  if (!range || !els.weatherHigh || !els.weatherLow) {
    return;
  }

  getTemperatureDisplayOrder(month).forEach((key) => {
    range.append(key === 'high' ? els.weatherHigh : els.weatherLow);
  });
}

function invalidateWeatherForStationChange(stationCode = '') {
  if (state.weatherTimer) {
    clearInterval(state.weatherTimer);
    state.weatherTimer = null;
  }
  state.weatherSyncStationCode = String(stationCode || '');
  state.weatherRequestGeneration += 1;
  state.weatherAbortController?.abort();
  state.weatherAbortController = null;
  state.weatherRequestInFlight = false;
  state.weatherDataStationCode = '';
  state.weatherLastUpdatedAt = null;
  state.weatherLastErrorAt = null;
  setWeatherWidgetLoadFailed(true);
}

async function updateWeather() {
  if (isAutomaticWorkSuspended()) {
    scheduleMaintenanceResume();
    return;
  }

  if (!isSidebarWidgetVisible('weather')) {
    return;
  }
  if (state.weatherRequestInFlight) {
    return;
  }

  const station = getSelectedStationWeatherLocation();
  if (!station) {
    state.weatherLastUpdatedAt = null;
    setWeatherWidgetLoadFailed(true);
    updateStatusToast();
    return;
  }
  const requestStationCode = station.stationCode;
  const latitude = station.latitude;
  const longitude = station.longitude;
  const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,weather_code&hourly=precipitation_probability&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=Asia%2FSeoul&forecast_days=1`;
  const airUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm2_5,pm10&timezone=Asia%2FSeoul`;
  const requestGeneration = state.weatherRequestGeneration + 1;
  state.weatherRequestGeneration = requestGeneration;
  const controller = new AbortController();
  state.weatherAbortController = controller;
  const timeoutTimer = setTimeout(() => controller.abort(), 15 * 1000);
  state.weatherRequestInFlight = true;

  try {
    const requestOptions = { signal: controller.signal, cache: 'no-store' };
    const [forecastResult, airResult] = await Promise.allSettled([
      fetch(forecastUrl, requestOptions).then(async (response) => {
        if (!response.ok) {
          throw new Error(`Weather forecast request failed (${response.status})`);
        }
        return response.json();
      }),
      fetch(airUrl, requestOptions).then(async (response) => {
        if (!response.ok) {
          throw new Error(`Air quality request failed (${response.status})`);
        }
        return response.json();
      })
    ]);
    if (requestGeneration !== state.weatherRequestGeneration) {
      return;
    }
    if (forecastResult.status !== 'fulfilled') {
      throw forecastResult.reason || new Error('Weather forecast request failed');
    }

    const forecast = forecastResult.value;
    const air = airResult.status === 'fulfilled' ? airResult.value : null;
    if (!isSidebarWidgetVisible('weather') || getSelectedStationWeatherLocation()?.stationCode !== requestStationCode) {
      return;
    }
    const current = forecast.current || {};
    const daily = forecast.daily || {};
    const hourly = forecast.hourly || {};
    const requiredNumbers = [
      current.temperature_2m,
      current.weather_code,
      daily.temperature_2m_max?.[0],
      daily.temperature_2m_min?.[0]
    ].map(Number);
    if (requiredNumbers.some((value) => !Number.isFinite(value))) {
      throw new Error('Weather response is incomplete');
    }
    const now = new Date();
    const hourlyIndex = (hourly.time || []).findIndex((time) => new Date(time).getHours() === now.getHours());
    const precip = hourlyIndex >= 0 ? hourly.precipitation_probability?.[hourlyIndex] : hourly.precipitation_probability?.[0];
    const sunrise = daily.sunrise?.[0];
    const sunset = daily.sunset?.[0];
    const sunLabel = sunrise && now < new Date(sunrise) ? '\uC77C\uCD9C' : '\uC77C\uBAB0';
    const sunValue = sunLabel === '\uC77C\uCD9C' ? sunrise : sunset;

    els.weatherIcon.innerHTML = getWeatherIcon(Number(current.weather_code));
    els.weatherTemp.textContent = `${Math.round(Number(current.temperature_2m))}\u00B0`;
    if (air?.current) {
      renderAirQuality(air.current);
    } else if (state.weatherDataStationCode !== requestStationCode) {
      els.weatherAirQuality.textContent = '\uC815\uBCF4\uC5C6\uC74C';
    }
    els.weatherHigh.textContent = `\uCD5C\uACE0 ${Math.round(Number(daily.temperature_2m_max?.[0]))}\u00B0`;
    els.weatherLow.textContent = `\uCD5C\uC800 ${Math.round(Number(daily.temperature_2m_min?.[0]))}\u00B0`;
    applyTemperatureDisplayOrder(now.getMonth() + 1);
    const sunRowLabel = els.weatherSunTime.closest('.life-info-row')?.querySelector('.life-info-label');
    if (sunRowLabel) {
      sunRowLabel.textContent = sunLabel;
    }
    els.weatherSunTime.textContent = formatHourMinute(sunValue);
    els.weatherPrecip.textContent = `${Number.isFinite(Number(precip)) ? Math.round(Number(precip)) : 0}%`;
    state.weatherDataStationCode = requestStationCode;
    state.weatherLastUpdatedAt = new Date().toISOString();
    state.weatherLastErrorAt = null;
    setWeatherWidgetLoadFailed(false);
    updateStatusToast();
  } catch (err) {
    if (requestGeneration !== state.weatherRequestGeneration) {
      return;
    }
    state.weatherLastErrorAt = new Date().toISOString();
    const hasSameStationData = state.weatherDataStationCode === requestStationCode
      && !!state.weatherLastUpdatedAt;
    if (!hasSameStationData) {
      state.weatherDataStationCode = '';
      state.weatherLastUpdatedAt = null;
      setWeatherWidgetLoadFailed(true);
    } else {
      setWeatherWidgetLoadFailed(false);
    }
    updateStatusToast();
  } finally {
    clearTimeout(timeoutTimer);
    if (requestGeneration === state.weatherRequestGeneration) {
      state.weatherRequestInFlight = false;
      state.weatherAbortController = null;
    }
  }
}

function syncWeatherUpdates(forceRefresh = false) {
  const selectedStationCode = getSelectedStationWeatherLocation()?.stationCode || '';
  const stationChanged = selectedStationCode !== state.weatherSyncStationCode;
  if (stationChanged) {
    invalidateWeatherForStationChange(selectedStationCode);
  }

  if (isAutomaticWorkSuspended()) {
    if (state.weatherTimer) {
      clearInterval(state.weatherTimer);
      state.weatherTimer = null;
    }
    scheduleMaintenanceResume();
    return;
  }

  if (!isSidebarWidgetVisible('weather')) {
    if (state.weatherTimer) {
      clearInterval(state.weatherTimer);
      state.weatherTimer = null;
    }
    state.weatherRequestGeneration += 1;
    state.weatherAbortController?.abort();
    state.weatherAbortController = null;
    state.weatherRequestInFlight = false;
    return;
  }

  if (forceRefresh && !stationChanged) {
    if (state.weatherTimer) {
      clearInterval(state.weatherTimer);
      state.weatherTimer = null;
    }
    state.weatherRequestGeneration += 1;
    state.weatherAbortController?.abort();
    state.weatherAbortController = null;
    state.weatherRequestInFlight = false;
  }

  if (state.weatherTimer) {
    return;
  }

  updateWeather();
  state.weatherTimer = setInterval(updateWeather, 10 * 60 * 1000);
}

function updateBackgroundWidgetTasks({ forceWeather = false } = {}) {
  renderMaintenanceStatus();
  if (!isAutomaticWorkSuspended()) {
    clearMaintenanceResumeTimer();
  }
  syncClockUpdates();
  syncWeatherUpdates(forceWeather);
  syncTimetableUpdates();
  syncSolarTermUpdates();
  syncDailyAdviceUpdates();
  syncMultiInfoWidget();
  updateStatusToast();
}

function renderClockHour(hour) {
  const normalizedHour = Math.min(12, Math.max(1, Number.parseInt(hour, 10) || 12));
  const text = String(normalizedHour).padStart(2, '0');
  const hideLeadingZero = normalizedHour < 10;
  return `
        <span class="clock-hour-digit clock-hour-tens ${hideLeadingZero ? 'clock-hidden-leading-zero' : ''}">${text[0]}</span>
        <span class="clock-hour-digit clock-hour-ones">${text[1]}</span>
      `;
}

function updateClock() {
  if (!isSidebarWidgetVisible('datetime')) {
    return;
  }

  const now = new Date();
  const month = now.getMonth() + 1;
  const date = now.getDate();
  const dayNames = ['\uC77C\uC694\uC77C', '\uC6D4\uC694\uC77C', '\uD654\uC694\uC77C', '\uC218\uC694\uC77C', '\uBAA9\uC694\uC77C', '\uAE08\uC694\uC77C', '\uD1A0\uC694\uC77C'];
  const day = dayNames[now.getDay()];
  const rawHours = now.getHours();
  const displayHour = rawHours % 12 || 12;
  const period = rawHours >= 12 ? '\uC624\uD6C4' : '\uC624\uC804';
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  if (els.sidebarDate) {
    els.sidebarDate.textContent = `${month}\uC6D4 ${date}\uC77C ${day}`;
  }
  if (els.sidebarClock) {
    els.sidebarClock.innerHTML = `
      <span class="sidebar-clock-period">${period}</span>
      <span class="sidebar-clock-time">
        <span class="clock-unit clock-hour">${renderClockHour(displayHour)}</span>
        <span class="clock-separator">:</span>
        <span class="clock-unit">${minutes}</span>
        <span class="clock-separator">:</span>
        <span class="clock-unit">${seconds}</span>
      </span>
    `;
  }
}

function syncClockUpdates() {
  if (!isSidebarWidgetVisible('datetime')) {
    if (state.clockTimer) {
      clearInterval(state.clockTimer);
      state.clockTimer = null;
    }
    return;
  }

  if (state.clockTimer) {
    return;
  }

  updateClock();
  state.clockTimer = setInterval(updateClock, 1000);
}

arrangeSidebarInfoCards();
syncClockUpdates();

async function init() {
  document.title = KOREAN_APP_NAME;
  if (typeof window.desktopAPI.getDefaultConfig === 'function') {
    defaultConfig = await window.desktopAPI.getDefaultConfig();
  }
  if (typeof window.desktopAPI.getAppVersion === 'function') {
    state.appVersion = await window.desktopAPI.getAppVersion();
  }
  const config = await window.desktopAPI.getConfig();
  state.savedConfig = deepClone(config);
  state.draftConfig = mergeUIState(state.savedConfig, config);
  updateDirtyUi(false);
  if (els.toolbarTitle && state.appVersion) {
    els.toolbarTitle.textContent = `${KOREAN_APP_NAME} (v${state.appVersion})`;
  }
  if (typeof window.desktopAPI.onUpdateStatusChanged === 'function') {
    window.desktopAPI.onUpdateStatusChanged((status) => {
      renderUpdateStatus(status);
    });
  }
  if (typeof window.desktopAPI.onSmssPostSuccess === 'function') {
    window.desktopAPI.onSmssPostSuccess((status) => {
      updateSmssPostStatus(status);
    });
  }
  if (typeof window.desktopAPI.onRuntimeResume === 'function') {
    window.desktopAPI.onRuntimeResume(() => {
      updateFullscreenPlayback();
      refreshNoticePublishState();
      scheduleNoticePublishStateRefresh();
      scheduleTrainInfoAutoRefresh();
      updateBackgroundWidgetTasks({ forceWeather: true });
    });
  }
  if (typeof window.desktopAPI.getSmssPostStatus === 'function') {
    updateSmssPostStatus(await window.desktopAPI.getSmssPostStatus());
  }

  setupSidebarSettingsPanel();
  applySettingsHelpTooltips();
  bindToolbarAndPanels();
  bindSettingsForm();
  bindSidebarSettingsForm();
  bindDividerDrag();
  bindSidebarResizer();
  bindSidebarFitMonitoring();
  bindWebviewPopupHandling();
  bindFullscreenInteractions();
  bindActivityVisibility();
  bindShortcuts();

  state.isFullscreen = await window.desktopAPI.isFullscreen();
  updateToolbarVisibility();

  applyLayout();
  applySidebarWidth(state.draftConfig.sidebar?.width);
  setWeatherWidgetLoadFailed(true);
  applyBrowserSettings();
  logSmssLayoutState('init');
  applySettingsToForm();
  await refreshUpdateStatus();
  state.maintenanceStatusTimer = setInterval(renderMaintenanceStatus, 60 * 1000);
  scheduleTrainInfoAutoRefresh();
  scheduleSmssPostWatchdog();
  renderPlaylist();
  updateBackgroundWidgetTasks();
  updateStatusToast();

  await refreshMissingFlags();
  await window.desktopAPI.setAlwaysOnTop(state.draftConfig.window.alwaysOnTop);
  await window.desktopAPI.setPreventMinimize(state.draftConfig.window.preventMinimize);

  state.currentIndex = 0;
  showSlide(0);
  scheduleNoticePublishStateRefresh();
  window.setInterval(updateFullscreenPlayback, 250);

  if (typeof window.desktopAPI.sendRuntimeHeartbeat === 'function') {
    window.desktopAPI.sendRuntimeHeartbeat();
    clearInterval(state.runtimeHeartbeatTimer);
    state.runtimeHeartbeatTimer = setInterval(() => {
      window.desktopAPI.sendRuntimeHeartbeat();
    }, 15 * 1000);
  }

  if (typeof window.desktopAPI.getSmokeTestOptions === 'function') {
    const smokeTestOptions = await window.desktopAPI.getSmokeTestOptions();
    if (smokeTestOptions?.autoRefresh) {
      setTimeout(async () => {
        let completed = false;
        let error = null;
        try {
          if (smokeTestOptions.forceAutoRefreshFailure) {
            throw new Error('forced-auto-refresh-smoke-failure');
          }
          completed = await refreshBrowserAndActivateLine4('smoke-auto-refresh');
        } catch (err) {
          error = err?.message || String(err);
        }
        const result = {
          completed,
          noticeMode: state.noticePanelHidden ? 'hidden' : 'visible',
          time: new Date().toISOString(),
          error
        };
        console.log(`[SMOKE AUTO REFRESH] ${JSON.stringify(result)}`);
        window.desktopAPI.reportSmokeAutoRefreshResult?.(result);
      }, 3500);
    }
  }
}

init();
