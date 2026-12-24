'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.widgetBI = exports.BoldBI = void 0;
const embeddingLocalization_1 = require("./types/embeddingLocalization");
const early_feedback_assets_1 = require("./utils/early_feedback_assets");
const early_feedback_display_1 = require("./utils/early_feedback_display");
const early_feedback_projection_1 = require("./utils/early_feedback_projection");
const dependency_readiness_1 = require("./utils/dependency_readiness");
const viewer_assets_1 = require("./utils/viewer_assets");
const enum_1 = require("./types/enum");
const default_1 = require("./types/default");
const sdk_deprecation_utils_1 = require("./utils/sdk_deprecation_utils");
let bbEmbed;
let tabInstance;
// Static resource state only; never stores authentication or dashboard data.
const dependencyScriptStates = new WeakMap();
class BoldBI {
    constructor(config) {
        this._authorizeResponse = null;
        this.editDesignerWait = null;
        this.optimizedAssetAttempted = false;
        this.optimizedAssetPending = false;
        this.optimizedAssetsActive = false;
        this.fullBundleOverSelective = false;
        this.optimizedAssetGeneration = 0;
        this.optimizedWrapperWait = null;
        this.dependencyWait = null;
        this.dependencyWaitGeneration = 0;
        this.pendingDependencyScripts = new Set();
        this.failedDependencyScript = false;
        this.unknownDependencyScript = false;
        this.dependencyScriptCleanup = [];
        this.earlyFeedbackProjection = null;
        this.earlyFeedbackAssets = null;
        this.earlyFeedbackDisplay = null;
        // While early feedback is pending, the designer start defers removing the
        // SDK's basic loader so no blank gap precedes the early layout.
        this.earlyFeedbackLoaderDeferral = null;
        // authorizationServer.url request started by loadDashboard (see _startEarlyAuthorization). One per load: its response
        // is handed to the first _getAuthorizationToken, so the host endpoint is still called once.
        this.earlyAuthorization = null;
        this.loadPinboard = this.Invoke(function () {
            if (!this.invalidDetail) {
                if (this.embedOptions.pinboardName == '') {
                    throw new Error(embeddingLocalization_1.errorMessages['PinboardNameEmpty']);
                }
                if (this.embedOptions.mode != BoldBI.Mode.View) {
                    throw new Error(embeddingLocalization_1.errorMessages['UnablePinboardRender']);
                }
                this.embedOptions.dashboardIds = [];
                this.embedOptions.dashboardPaths = [];
                if (!this._checkWidgetList()) {
                    if (this._shouldRenderComponent()) {
                        this._setEmbedDefaults();
                        this.isPinboardRendering = true;
                        this._showLoader();
                        this._isDependencyLoaded(this);
                    }
                    else if (this._isStrictCspIframeFallbackEnabled()) {
                        this._throwError(embeddingLocalization_1.errorMessages['StrictCspIframeFallbackUnsupported']);
                    }
                    else if (this._shouldRenderIframe()) {
                        this._createIframe(this._getDashboardIframeUrl());
                    }
                }
            }
        });
        this.loadDatasource = this.Invoke(function () {
            if (!this.invalidDetail) {
                if (this.embedOptions.dashboardId || this.embedOptions.dashboardPath) {
                    this.embedOptions.dashboardId = this.embedOptions.dashboardPath = '';
                }
                if (this.embedOptions.pinboardName != '') {
                    this.embedOptions.pinboardName = '';
                }
                if (!this._checkWidgetList()) {
                    if (this.embedOptions.mode == BoldBI.Mode.DataSource || this.embedOptions.mode == BoldBI.Mode.Connection) {
                        if (this._shouldRenderComponent()) {
                            this.isWidgetMode = false;
                            this.widgetName = '';
                            this.isDashboardViewMode = false;
                            this.dashboardViewName = '';
                            this._showLoader();
                            this._isDependencyLoaded(this);
                        }
                        else if (this._shouldRenderIframe()) {
                            this._createIframe(this._getDatasourceIframeUrl());
                        }
                    }
                    else {
                        throw new Error(embeddingLocalization_1.errorMessages['EmbedModeInvalid']);
                    }
                }
            }
        });
        this.viewer = {
            refresh: () => {
                this.deprecated = false;
                this.refreshDashboard();
            },
            resize: () => {
                this.deprecated = false;
                this.resizeDashboard();
            },
            resetFilter: () => {
                this.deprecated = false;
                this.clearAllFilter();
            },
            updateFilters: (filtervalues) => {
                this.deprecated = false;
                this.updateFilters(filtervalues);
            },
            // Viewer methods delegate to class methods to follow the existing SDK public-method binding pattern.
            showViewDataDialog: (options) => {
                this.deprecated = false;
                this.showViewDataDialog(options);
            },
            exportAsExcel: (info) => {
                this.deprecated = false;
                if (info.widgetName) {
                    this.exportWidgetAsExcel(info);
                }
                else {
                    this.exportDashboardAsExcel(info);
                }
            },
            exportAsImage: (info) => {
                this.deprecated = false;
                if (info.widgetName) {
                    this.exportWidgetAsImage(info);
                }
                else {
                    this.exportDashboardAsImage(info);
                }
            },
            exportAsPdf: (info) => {
                this.deprecated = false;
                if (info.widgetName) {
                    this.exportWidgetAsPdf(info);
                }
                else {
                    this.exportDashboardAsPdf(info);
                }
            },
            exportAsCSV: (info) => {
                this.deprecated = false;
                if (info.widgetName) {
                    this.exportWidgetAsCsv(info);
                }
            },
            addComment: (comment, callBackFn) => {
                this.deprecated = false;
                if (comment.widgetId) {
                    this.addWidgetComment(comment, callBackFn);
                }
                else {
                    this.addDashboardComment(comment, callBackFn);
                }
            },
            editComment: (comment, callBackFn) => {
                this.deprecated = false;
                if (comment.widgetId) {
                    this.editWidgetComment(comment, callBackFn);
                }
                else {
                    this.editDashboardComment(comment, callBackFn);
                }
            },
            deleteComment: (comment, callBackFn) => {
                this.deprecated = false;
                if (comment.widgetId) {
                    this.deleteWidgetComment(comment, callBackFn);
                }
                else {
                    this.deleteDashboardComment(comment, callBackFn);
                }
            },
            fetchComments: (commentType, comment, callBackFn) => {
                this.deprecated = false;
                this.getComments(commentType, comment, callBackFn);
            }
        };
        this.pinboard = {
            addWidget: (Id, widgetId, widgetName) => {
                this.deprecated = false;
                this.addWidgetToPinboard(Id, widgetId, widgetName);
            }
        };
        this.dataSource = {
            refresh: () => {
                this.deprecated = false;
                this.updateDatasource();
            }
        };
        this.designer = {
            publish: (publishModel, containerId) => {
                this.deprecated = false;
                this.saveDashboard(publishModel, containerId);
            }
        };
        this.widget = {
            fetchData: (widgetName, clientFnc, dashboardId) => {
                this.deprecated = false;
                this.getWidgetData(widgetName, clientFnc, dashboardId);
            },
            refresh: (widgetNames, hideLoader, dashboardId) => {
                this.deprecated = false;
                this.refreshWidgetData(widgetNames, hideLoader, dashboardId);
            },
            getInstance: (eleID) => {
                this.deprecated = false;
                return this.getWidgetInstance(eleID);
            },
            updatefilters: (filters) => {
                this.deprecated = false;
                this.updateWidgetFilters(filters);
            },
            dispose: (eleID) => {
                this.deprecated = false;
                this.removeWidgetInstance(eleID);
                this.deprecated = false;
            }
        };
        this.view = {
            delete: (viewId, callBackFn) => {
                this.deprecated = false;
                this.deleteFilterView(viewId, callBackFn);
            },
            update: (viewParameters, callBackFunc) => {
                this.deprecated = false;
                this.updateFilterView(viewParameters, callBackFunc);
            },
            save: (viewParameters, callBackFunc) => {
                this.deprecated = false;
                this.saveFilterView(viewParameters, callBackFunc);
            },
            saveAs: (viewParameters, callBackFunc) => {
                this.deprecated = false;
                this.saveAsFilterView(viewParameters, callBackFunc);
            },
            fetchById: (viewId, callBackFn) => {
                this.deprecated = false;
                this.getViewByViewId(viewId, callBackFn);
            },
            fetchByDashboardId: (dashboardId, callBackFn) => {
                this.deprecated = false;
                this.getViewsByDashboardId(dashboardId, callBackFn);
            }
        };
        this._initializeUrls = this.Invoke(function () {
            if (this.embedOptions.enableDomainMasking) {
                if (this.embedOptions.authorizationServer.url === '' && this.embedOptions.token === '' && this.embedOptions.embedToken === '') {
                    this.designerRootUrl = this.embedOptions.serverUrl;
                    return true;
                }
                else {
                    throw new Error(embeddingLocalization_1.errorMessages['DomainMaskingError']);
                }
            }
            if (this.embedOptions.serverUrl.indexOf('/bi') <= 0) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidBoldBIURL']);
            }
            if (this.embedOptions.environment == BoldBI.Environment.Enterprise) {
                this.rootUrl = this.embedOptions.serverUrl.substr(0, (this.embedOptions.serverUrl.indexOf('/bi/') >= 0 ? (this.embedOptions.serverUrl.indexOf('/bi/') + 3) : (this.embedOptions.serverUrl.indexOf('/bi') + 3)));
                this.baseUrl = this.embedOptions.serverUrl;
                this.siteIdentifier = this.embedOptions.serverUrl.indexOf('/site/') >= 0 ? this.embedOptions.serverUrl.substr(this.embedOptions.serverUrl.indexOf('/site/') + 1) : '';
                this.dashboardServerApiUrl = this.rootUrl + '/api' + (this._isEmptyOrSpaces(this.siteIdentifier) ? '' : ('/' + this.siteIdentifier));
                this.designerRootUrl = this.rootUrl + '/designer';
                this.customThemeUrl = this.rootUrl.replace(/\/bi(?!.*\/bi)/, '/ums/theme/styles');
            }
            else {
                this.rootUrl = this.embedOptions.serverUrl.endsWith('/') ? this.embedOptions.serverUrl.slice(0, -1) : this.embedOptions.serverUrl;
                this.baseUrl = this.embedOptions.serverUrl;
                this.siteIdentifier = '';
                this.dashboardServerApiUrl = this.rootUrl + '/api';
            }
            this.scheduleEndpointUrl = this.baseUrl + '/datasources/recurrence-type-page';
            return true;
        });
        this._addJquerydependentFiles = this.Invoke(function () {
            if (!this._checkDepedentFileExists(this.jQueryDepedentFile, false) && !(window.jQuery != undefined && window.jQuery().jquery == '3.5.0')) {
                const script = document.createElement('script');
                let url;
                if (this.embedOptions.environment == BoldBI.Environment.Enterprise) {
                    url = this.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/script/" + this.jQueryDepedentFile : this.rootUrl + '/cdn/scripts/designer/' + this.jQueryDepedentFile;
                }
                else {
                    url = this.cdnLink + '/scripts/designer/' + this.jQueryDepedentFile;
                }
                script.setAttribute('src', this._appendEmbedResourceVersion(url));
                if (this.embedOptions.nonce) {
                    script.nonce = this.embedOptions.nonce;
                }
                this._trackDependencyScript(script, true);
                document.head.appendChild(script);
                // now wait for it to load...
                script.onload = () => {
                    try {
                        const scriptTag = document.createElement('script');
                        scriptTag.append(this.jqConflictFile);
                        if (this.embedOptions.nonce) {
                            scriptTag.nonce = this.embedOptions.nonce;
                        }
                        document.head.appendChild(scriptTag);
                        bbEmbed = window.bbEmbed = window.bb$;
                        this._addWrapperDependentFiles(this, this.wrapperDependentScriptFiles);
                        this._loadDepedentFiles();
                    }
                    catch (e) {
                        this._throwError(embeddingLocalization_1.errorMessages['ServerNotFound']);
                        this.invalidDetail = true;
                    }
                };
                script.onerror = (arg) => this._handleEnvironmentError(arg);
            }
            else {
                // Reused jQuery is commonly already ready (second dashboard/open).
                // Do not impose a full polling tick before loading its dependencies.
                const continueWhenReady = () => {
                    if (!window.jQuery) {
                        return false;
                    }
                    bbEmbed = window.bbEmbed = window.$;
                    if (typeof window.bb$ != 'undefined') {
                        bbEmbed = window.bbEmbed = window.bb$;
                    }
                    this._addWrapperDependentFiles(this, this.wrapperDependentScriptFiles);
                    this._loadDepedentFiles();
                    return true;
                };
                if (!continueWhenReady()) {
                    const checkjQueryLoaded = setInterval(() => {
                        if (continueWhenReady()) {
                            clearInterval(checkjQueryLoaded);
                        }
                    }, 1000);
                }
            }
        });
        this._renderDashboard = this.Invoke(function (responseInfo) {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15, _16, _17, _18, _19, _20, _21, _22, _23, _24, _25, _26, _27, _28, _29, _30, _31, _32, _33, _34, _35, _36, _37, _38, _39, _40, _41, _42, _43, _44, _45, _46, _47, _48, _49, _50, _51, _52, _53, _54, _55, _56, _57, _58, _59, _60, _61, _62, _63, _64, _65, _66, _67, _68, _69, _70, _71, _72, _73, _74, _75, _76, _77, _78, _79, _80, _81, _82, _83, _84, _85, _86, _87, _88, _89, _90, _91, _92, _93, _94, _95, _96, _97, _98, _99, _100, _101, _102, _103, _104, _105, _106, _107, _108, _109, _110, _111, _112, _113, _114, _115, _116, _117, _118, _119, _120, _121, _122, _123, _124, _125, _126, _127, _128, _129, _130, _131, _132, _133, _134, _135, _136, _137, _138, _139, _140, _141, _142, _143, _144, _145, _146, _147, _148, _149, _150, _151, _152, _153, _154, _155, _156, _157, _158, _159, _160, _161, _162, _163, _164, _165, _166, _167, _168, _169, _170, _171, _172, _173, _174, _175, _176, _177, _178, _179, _180, _181, _182, _183, _184, _185, _186, _187, _188, _189, _190, _191, _192, _193, _194, _195, _196, _197, _198, _199, _200, _201, _202, _203, _204, _205, _206, _207, _208, _209, _210, _211, _212, _213, _214, _215, _216, _217, _218, _219, _220, _221, _222, _223, _224, _225, _226, _227, _228, _229, _230, _231, _232, _233, _234, _235, _236, _237, _238, _239, _240, _241, _242, _243, _244, _245, _246, _247, _248, _249, _250, _251, _252, _253, _254, _255, _256, _257, _258, _259, _260, _261, _262, _263, _264, _265, _266, _267, _268, _269, _270, _271, _272, _273, _274, _275, _276, _277, _278, _279, _280, _281, _282, _283, _284, _285, _286, _287, _288, _289, _290, _291, _292, _293, _294, _295, _296, _297, _298, _299, _300, _301, _302, _303, _304, _305, _306, _307, _308, _309, _310, _311, _312, _313, _314, _315, _316, _317, _318, _319, _320, _321, _322, _323, _324, _325, _326, _327, _328, _329, _330, _331, _332, _333, _334, _335, _336, _337, _338, _339, _340, _341, _342, _343, _344, _345, _346, _347, _348, _349, _350, _351, _352, _353, _354, _355, _356, _357, _358, _359, _360, _361, _362, _363, _364, _365, _366, _367, _368, _369, _370, _371, _372, _373, _374, _375, _376, _377, _378, _379, _380, _381, _382, _383, _384, _385, _386, _387, _388;
            const that = this;
            const parameter = '';
            if (responseInfo == null) {
                throw new Error(embeddingLocalization_1.errorMessages['NullResponse']);
            }
            const responseMessage = responseInfo.Data;
            if (!responseInfo.Status && !this.embedOptions.enableDomainMasking) {
                if (responseInfo.errorMessage == embeddingLocalization_1.errorMessages['PageUnavailable']) {
                    responseInfo.Status = false;
                    responseInfo.Message = responseInfo.errorMessage;
                }
                if (responseInfo.Message === embeddingLocalization_1.errorMessages['ObjectRefNotSet']) {
                    if (this.embedOptions.mode === 'view' || this.embedOptions.mode === 'design') {
                        if (!this._isEmptyOrSpaces(this.embedOptions.dashboardId) || !this._isEmptyOrSpaces(this.embedOptions.dashboardPath)) {
                            responseInfo.Message = embeddingLocalization_1.errorMessages['InvalidDbrdDetails'];
                        }
                        if (!this._isEmptyOrSpaces(this.embedOptions.pinboardName)) {
                            responseInfo.Message = embeddingLocalization_1.errorMessages['InvalidPinboardName'];
                        }
                    }
                }
                if (responseInfo.Message == undefined) {
                    throw new Error(embeddingLocalization_1.errorMessages['InvalidResponse']);
                }
                else {
                    throw new Error(responseInfo.Message);
                }
            }
            else {
                if (Array.isArray(responseInfo.Data) && this._isEmptyOrSpaces(this.embedOptions.dashboardId) && this._isEmptyOrSpaces(this.embedOptions.dashboardPath)) {
                    for (const item of responseInfo.Data) {
                        if ('ErrorMessage' in item) {
                            const errorMsg = `BoldBI Embedded: ${item.ErrorMessage}`;
                            if (!this._isNullOrUndefined(this.embedOptions.events.onError) && this.embedOptions.events.onError !== '') {
                                const errormessage = new Error(errorMsg);
                                this.onErrorClient(errormessage);
                            }
                            else {
                                console.error(errorMsg);
                            }
                            responseInfo.Data = responseInfo.Data.filter((dataItem) => dataItem !== item);
                        }
                    }
                    const accessDeniedCount = responseMessage.filter((itemValue) => 'ErrorMessage' in itemValue && itemValue.ErrorMessage.includes('Access denied for the item')).length;
                    if (accessDeniedCount === responseMessage.length) {
                        throw new Error(embeddingLocalization_1.errorMessages['AccessDeniedItem']);
                    }
                    if (!responseInfo.Data.length) {
                        throw new Error(embeddingLocalization_1.errorMessages['InvalidDbrdDetails']);
                    }
                }
                const embedResponse = responseInfo.Data;
                if (this.embedOptions.pinboardName != '' && this.pinboardIds.length == 0) {
                    if (embedResponse.ColumnInfo) {
                        this._renderPinboard(embedResponse);
                    }
                    else {
                        throw new Error(embeddingLocalization_1.errorMessages['InvalidPinboardName']);
                    }
                }
                else if (!this._isNullOrUndefined(embedResponse) && embedResponse.length) {
                    if (this.isWidgetMode) {
                        const ele = document.getElementById(this.embedOptions.embedContainerId);
                        if (BoldBI._hasinstance(ele, 'embeddedBoldBI')) {
                            BoldBI._removeinstance(ele, 'embeddedBoldBI');
                        }
                        throw new Error(embeddingLocalization_1.errorMessages['MultitabDbrdWidgetRender']);
                    }
                    else if (this.embedOptions.mode != BoldBI.Mode.View) {
                        const ele = document.getElementById(this.embedOptions.embedContainerId);
                        if (BoldBI._hasinstance(ele, 'embeddedBoldBI')) {
                            BoldBI._removeinstance(ele, 'embeddedBoldBI');
                        }
                        throw new Error(embeddingLocalization_1.errorMessages['NotRenderMultitabDashboard']);
                    }
                    this._renderMultiTabDashboard(embedResponse);
                }
                else {
                    let embedContainerId;
                    if (!this.embedOptions.enableDomainMasking) {
                        embedResponse.ItemDetail = this.embedOptions.mode !== BoldBI.Mode.Connection ? (!this.embedOptions.token && !this.embedOptions.embedToken && typeof responseInfo.Data.ItemDetail === 'string' ? JSON.parse(responseInfo.Data.ItemDetail) : responseInfo.Data.ItemDetail) : null;
                    }
                    if (!this.embedOptions.token && !this.embedOptions.enableDomainMasking && !this.embedOptions.isPublicDashboard && !this.embedOptions.embedToken) {
                        if (this.embedOptions.mode == BoldBI.Mode.View || (embedResponse.ItemDetail && embedResponse.ItemDetail.IsEnableDefaultView)) {
                            this.isDefaultView = embedResponse.ItemDetail.IsEnableDefaultView;
                            this.embedOptions.dashboardSettings = this.embedOptions.dashboardSettings || {};
                            this.embedOptions.dashboardSettings.filterOverviewSettings = this.embedOptions.dashboardSettings.filterOverviewSettings || {};
                            this.embedOptions.settings = this.embedOptions.settings || {};
                            this.embedOptions.settings.viewer = this.embedOptions.settings.viewer || {};
                            this.embedOptions.settings.viewer.filterOverview = this.embedOptions.settings.viewer.filterOverview || {};
                            if (embedResponse.ItemDetail.ItemViews) {
                                this.embedOptions.dashboardSettings.filterOverviewSettings.viewId = this.embedOptions.settings.viewer.filterOverview.viewId = embedResponse.ItemDetail.ItemViews[0].ViewId;
                                this.embedOptions.dashboardSettings.filterOverviewSettings.viewName = this.embedOptions.settings.viewer.filterOverview.ViewName = embedResponse.ItemDetail.ItemViews[0].ViewName;
                                this.embedOptions.filterParameters = embedResponse.ItemDetail.ItemViews[0].QueryString;
                            }
                        }
                        if (this.embedOptions.mode == BoldBI.Mode.View) {
                            this.dashboardUrl = '/dashboard/' + embedResponse.ItemDetail.Id + '/' + embedResponse.ItemDetail.CategoryName + '/' + embedResponse.ItemDetail.Name + '?';
                        }
                        if (this.embedOptions.mode == BoldBI.Mode.View && this.embedOptions.viewId) {
                            this.embedOptions.dashboardId = embedResponse.ItemDetail.Id;
                        }
                    }
                    this.accessToken = that.embedOptions.enableDomainMasking ? null : that.embedOptions.token ? that.embedOptions.token : this.embedOptions.embedToken ? this.embedOptions.embedToken : embedResponse.access_token;
                    let dashboardName = '';
                    let childDashboardId;
                    if (this.pinboardIds.length > 0) {
                        const id = this.authToken ? embedResponse.Id : embedResponse.WidgetId;
                        bbEmbed.map(this.pinboardIds, function (value) {
                            if (value['widgetId'] == id) {
                                const instance = that._getDashboardInstance(value['pinboardContainerId'] + '_embeddedbi');
                                if (that._isNullOrUndefined(instance)) {
                                    embedContainerId = value['pinboardContainerId'];
                                }
                            }
                        });
                        childDashboardId = this.authToken ? embedResponse.ItemId : '';
                    }
                    else if (this.isMultiTab) {
                        const Id = this.embedOptions.token || this.embedOptions.embedToken ? embedResponse.DashboardId.toString().replaceAll('-', '') : embedResponse.ItemDetail.Id.toString().replaceAll('-', '');
                        embedContainerId = 'multi_' + Id;
                        const dashboardNames = !that._isNullOrUndefined((_a = that.embedOptions.dashboardSettings) === null || _a === void 0 ? void 0 : _a.dashboardName) && typeof that.embedOptions.dashboardSettings.dashboardName !== 'string' ? that.embedOptions.dashboardSettings.dashboardName : (_b = that.embedOptions.settings.viewer) === null || _b === void 0 ? void 0 : _b.dashboardName;
                        if (!that._isNullOrUndefined(dashboardNames) && Array.isArray(dashboardNames)) {
                            bbEmbed.map(dashboardNames, function (val) {
                                if (embedResponse.ItemDetail.Id === val.dashboardId) {
                                    dashboardName = val.displayName;
                                }
                            });
                        }
                        childDashboardId = that.embedOptions.token || this.embedOptions.embedToken ? embedResponse.DashboardId : '';
                    }
                    else {
                        embedContainerId = this.embedOptions.embedContainerId;
                        const dashboardNames = !that._isNullOrUndefined((_c = that.embedOptions.dashboardSettings) === null || _c === void 0 ? void 0 : _c.dashboardName) && typeof that.embedOptions.dashboardSettings.dashboardName == 'string' ? that.embedOptions.dashboardSettings.dashboardName : (_e = (_d = that.embedOptions.settings) === null || _d === void 0 ? void 0 : _d.viewer) === null || _e === void 0 ? void 0 : _e.dashboardName;
                        if (!that._isNullOrUndefined(dashboardNames) && typeof dashboardNames == 'string') {
                            dashboardName = dashboardNames;
                        }
                    }
                    const height = this.pinboardIds.length > 0 ? bbEmbed('#' + embedContainerId).height() : this.isMultiTab ? (this.embedOptions.height.indexOf('%') > 0 ? (this.embedOptions.height.includes('calc') ? 'calc(100% - 36px)' : 'calc(' + this.embedOptions.height + ' - 36px)') : (parseInt(this.embedOptions.height, 10) - 36 + 'px')) : this.embedOptions.height;
                    if ((!this.embedOptions.enableDomainMasking && !this.embedOptions.isPublicDashboard && !this.embedOptions.embedToken && (typeof (responseInfo.Data.UserDetail) != 'undefined'))) {
                        embedResponse.UserDetail = typeof responseInfo.Data.UserDetail === 'string' ? JSON.parse(responseInfo.Data.UserDetail) : responseInfo.Data.UserDetail;
                    }
                    if (this.embedOptions.mode == BoldBI.Mode.Connection) {
                        bbEmbed('<style type="text/css"> .e-dashboarddesigner .bbi-dbrd-connection-mode-dlg .bbi-dbrd-connection-mode-header .bbi-dbrd-icon-container .bbi-dbrd-close-icon{ display: none !important} </style>').appendTo('head');
                    }
                    this._onBoldBIAuthorizionComplete(embedResponse);
                    if (this.embedOptions.widgetList == '') {
                        const container = document.getElementById(embedContainerId);
                        if (container) {
                            document.getElementById(embedContainerId).style.height = height;
                            document.getElementById(embedContainerId).style.width = (this.embedOptions.pinboardName != '' ? document.getElementById(embedContainerId).style.width : (!this.isMultiTab ? this.embedOptions.width : '100%'));
                        }
                    }
                    const isViewMode = this.embedOptions.mode === BoldBI.Mode.View;
                    const isDesignMode = this.embedOptions.mode === BoldBI.Mode.Design;
                    const hasNoAuth = !((_f = this.embedOptions.authorizationServer) === null || _f === void 0 ? void 0 : _f.url) && !((_g = this.embedOptions.authorizationServer) === null || _g === void 0 ? void 0 : _g.data) && !this.embedOptions.token && !this.embedOptions.embedToken;
                    // Handle View Mode
                    if (isViewMode && hasNoAuth) {
                        if (!this._isNullOrUndefined((_h = this.embedOptions.dashboardSettings) === null || _h === void 0 ? void 0 : _h.filterOverviewSettings)) {
                            this.embedOptions.dashboardSettings.filterOverviewSettings.showSaveIcon = false;
                            this.embedOptions.dashboardSettings.filterOverviewSettings.showSaveAsIcon = false;
                        }
                        if (!this._isNullOrUndefined((_k = (_j = this.embedOptions.settings) === null || _j === void 0 ? void 0 : _j.viewer) === null || _k === void 0 ? void 0 : _k.filterOverview)) {
                            this.embedOptions.settings.viewer.filterOverview.save = false;
                            this.embedOptions.settings.viewer.filterOverview.saveAs = false;
                        }
                    }
                    let dashboardOptions;
                    const dashboardCommentEnabled = this._isDashboardCommentEnabled();
                    const fontFamilyValue = this._resolveThemeString((_o = (_m = (_l = this.embedOptions) === null || _l === void 0 ? void 0 : _l.settings) === null || _m === void 0 ? void 0 : _m.theme) === null || _o === void 0 ? void 0 : _o.fontFamily, (_p = this.embedOptions.dashboardSettings) === null || _p === void 0 ? void 0 : _p.fontFamily);
                    const localTheme = this._resolveThemeBoolean((_r = (_q = this.embedOptions.settings) === null || _q === void 0 ? void 0 : _q.theme) === null || _r === void 0 ? void 0 : _r.localTheme, (_t = (_s = this.embedOptions.dashboardSettings) === null || _s === void 0 ? void 0 : _s.themeSettings) === null || _t === void 0 ? void 0 : _t.isLocalTheme);
                    const fontFamilyUrl = this.embedOptions.environment === BoldBI.Environment.Enterprise ? this.rootUrl.replace(/\/bi(?!.*\/bi)/, '/ums/user-interface/fonts') + '?family=' + fontFamilyValue : `${this.rootUrl + '/user-interface/fonts?family=' + fontFamilyValue}`;
                    // eslint-disable-next-line
                    dashboardOptions = {
                        _earlyFeedbackProjection: this.earlyFeedbackProjection,
                        enableEarlyFeedback: ((_v = (_u = this.embedOptions.settings) === null || _u === void 0 ? void 0 : _u.viewer) === null || _v === void 0 ? void 0 : _v.earlyFeedback) === true &&
                            this.embedOptions.mode === BoldBI.Mode.View && !this.embedOptions.enableDomainMasking,
                        siteUrl: this.baseUrl,
                        showLoadingLogo: typeof ((_x = (_w = this.embedOptions.settings) === null || _w === void 0 ? void 0 : _w.viewer) === null || _x === void 0 ? void 0 : _x.showLoadingLogo) === 'boolean' ? this.embedOptions.settings.viewer.showLoadingLogo : true,
                        serviceUrl: this.designerRootUrl,
                        dataServiceUrl: this.designerRootUrl,
                        serverUrl: this.dashboardServerApiUrl,
                        hasAPIKey: that.embedOptions.enableDomainMasking || this.embedOptions.isPublicDashboard ? false : !(this._isJwtFormat(this.accessToken)),
                        viewerSettings: {
                            serviceUrl: this.designerRootUrl + '/v1.0/design'
                        },
                        nonce: this.embedOptions.nonce,
                        localeSettings: {
                            culture: !this._isEmptyOrSpaces((_z = (_y = this.embedOptions) === null || _y === void 0 ? void 0 : _y.localeSettings) === null || _z === void 0 ? void 0 : _z.culture) ? this.embedOptions.localeSettings.culture : !this._isEmptyOrSpaces((_2 = (_1 = (_0 = this.embedOptions) === null || _0 === void 0 ? void 0 : _0.settings) === null || _1 === void 0 ? void 0 : _1.locale) === null || _2 === void 0 ? void 0 : _2.culture) ? this.embedOptions.settings.locale.culture : 'en-US',
                            dateFormat: !this._isEmptyOrSpaces((_4 = (_3 = this.embedOptions) === null || _3 === void 0 ? void 0 : _3.localeSettings) === null || _4 === void 0 ? void 0 : _4.dateFormat) ? this.embedOptions.localeSettings.dateFormat : !this._isEmptyOrSpaces((_7 = (_6 = (_5 = this.embedOptions) === null || _5 === void 0 ? void 0 : _5.settings) === null || _6 === void 0 ? void 0 : _6.locale) === null || _7 === void 0 ? void 0 : _7.dateFormat) ? this.embedOptions.settings.locale.dateFormat : 'M/d/yyyy',
                            timeFormat: !this._isEmptyOrSpaces((_9 = (_8 = this.embedOptions) === null || _8 === void 0 ? void 0 : _8.localeSettings) === null || _9 === void 0 ? void 0 : _9.timeFormat) ? this.embedOptions.localeSettings.timeFormat : !this._isEmptyOrSpaces((_12 = (_11 = (_10 = this.embedOptions) === null || _10 === void 0 ? void 0 : _10.settings) === null || _11 === void 0 ? void 0 : _11.locale) === null || _12 === void 0 ? void 0 : _12.timeFormat) ? this.embedOptions.settings.locale.timeFormat : 'h:mm:ss tt'
                        },
                        mode: this.embedOptions.mode,
                        localData: {
                            loadFromData: this.embedOptions.localData.loadFromData,
                            layoutData: this.embedOptions.localData.layoutData,
                            widgetData: this.embedOptions.localData.widgetData
                        },
                        environment: this.embedOptions.environment,
                        IsEmbed: true,
                        siteIdentifier: (!this._isNullOrUndefined(this.siteIdentifier) && !this._isEmptyOrSpaces(this.siteIdentifier)) ? this.siteIdentifier.replace(/^site\//i, '') : '',
                        commentOptions: {
                            dashboard: dashboardCommentEnabled,
                            widget: false,
                            isEmbed: true,
                            isMultiTab: this.isMultiTab,
                            parentItemId: this.isMultiTab ? this.parentDbrdId : '',
                            commentPageUrl: this.baseUrl + '/comments/partial-view',
                            serviceAuthorizationToken: this.accessToken,
                            dashboardServerApiUrl: this.dashboardServerApiUrl,
                            viewer: 'v2'
                        },
                        _isPublic: this.embedOptions.mode != BoldBI.Mode.Connection ? this.embedOptions.enableDomainMasking || !(this._isNullOrUndefined(this.embedOptions.embedToken) || this._isEmptyOrSpaces(this.embedOptions.embedToken)) ? '' : (this._isNullOrUndefined(embedResponse.ItemDetail)) ? '' : embedResponse.ItemDetail.IsPublic : '',
                        itemId: this.embedOptions.mode != BoldBI.Mode.Connection ? this.embedOptions.enableDomainMasking ? this.embedOptions.dashboardId : (this._isNullOrUndefined(this.authToken) || this._isEmptyOrSpaces(this.authToken)) ? embedResponse.ItemDetail.Id : that.embedOptions.isdesignerdraft ? embedResponse.draftItemID : childDashboardId ? childDashboardId : this.embedOptions.dashboardId : '',
                        dashboardPath: (this.embedOptions.mode == BoldBI.Mode.DataSource || this.embedOptions.mode == BoldBI.Mode.Connection) ? '' : this.embedOptions.enableDomainMasking ? this.embedOptions.dashboardId + '/0' : (this._isNullOrUndefined(this.authToken) || this._isEmptyOrSpaces(this.authToken)) ? embedResponse.ItemDetail.ItemLocation : childDashboardId ? childDashboardId + '/0' : this.embedOptions.dashboardId + '/' + embedResponse.dashboardVersion,
                        serviceAuthorizationToken: this.accessToken,
                        dashboardName: (this.embedOptions.mode == BoldBI.Mode.DataSource || this.embedOptions.mode == BoldBI.Mode.Connection) ? '' : this.embedOptions.enableDomainMasking ? '' : (this._isNullOrUndefined(embedResponse.ItemDetail)) ? '' : this._isEmptyOrSpaces(dashboardName) ? embedResponse.ItemDetail.Name : dashboardName,
                        dashboardDescription: (this.embedOptions.mode == BoldBI.Mode.DataSource || this.embedOptions.mode == BoldBI.Mode.Connection) ? '' : this.embedOptions.enableDomainMasking ? '' : (this._isNullOrUndefined(embedResponse.ItemDetail)) ? '' : embedResponse.ItemDetail.Description,
                        IsProxy: this.embedOptions.enableDomainMasking ? true : false,
                        theme: this._isEmptyOrSpaces(this.multiTabTheme) ? this.embedOptions.theme : this.multiTabTheme,
                        enableTheme: false,
                        enableFilterOverview: typeof this.embedOptions.dashboardSettings.enableFilterOverview === 'boolean' ? this.embedOptions.dashboardSettings.enableFilterOverview : (_16 = (_15 = (_14 = (_13 = this.embedOptions.settings) === null || _13 === void 0 ? void 0 : _13.viewer) === null || _14 === void 0 ? void 0 : _14.filterOverview) === null || _15 === void 0 ? void 0 : _15.enabled) !== null && _16 !== void 0 ? _16 : true,
                        isPinWidget: this.pinboardIds.length > 0,
                        layoutSetting: this.embedOptions.layoutSettings,
                        export: {
                            Image: this.dashboardWidgetExports.export.image,
                            Excel: this.dashboardWidgetExports.export.excel,
                            Pdf: this.dashboardWidgetExports.export.pdf,
                            CustomFontFamilyUrl: fontFamilyValue ? fontFamilyUrl : '',
                            IsDefaultFont: false
                        },
                        dashboardExportMenuSettings: {
                            showCSV: this.dashboardWidgetExports.export.csv,
                            showExcel: this.dashboardWidgetExports.export.excel,
                            showImage: this.dashboardWidgetExports.export.image,
                            showPDF: this.dashboardWidgetExports.export.pdf
                        },
                        widgetExportMenuSettings: {
                            showCSV: this.dashboardWidgetExports.export.csv,
                            showExcel: this.dashboardWidgetExports.export.excel,
                            showImage: this.dashboardWidgetExports.export.image,
                            showPDF: this.dashboardWidgetExports.export.pdf
                        },
                        filterParameters: parameter + (this._isEmptyOrSpaces(this.embedOptions.filterParameters) ? '' : '&') + ((this.isMultiTab && window['multiTabFilterParameter']) ? window['multiTabFilterParameter'] : this.embedOptions.filterParameters),
                        designCanvasSettings: {
                            margin: !this._isNullOrUndefined((_18 = (_17 = this.embedOptions) === null || _17 === void 0 ? void 0 : _17.designCanvasSettings) === null || _18 === void 0 ? void 0 : _18.margin) ? this.embedOptions.designCanvasSettings.margin : !this._isNullOrUndefined((_21 = (_20 = (_19 = this.embedOptions) === null || _19 === void 0 ? void 0 : _19.settings) === null || _20 === void 0 ? void 0 : _20.designCanvas) === null || _21 === void 0 ? void 0 : _21.margin) ? (_23 = (_22 = this.embedOptions.settings) === null || _22 === void 0 ? void 0 : _22.designCanvas) === null || _23 === void 0 ? void 0 : _23.margin : null
                        },
                        widgetContainerSettings: {
                            margin: !this._isNullOrUndefined((_25 = (_24 = this.embedOptions) === null || _24 === void 0 ? void 0 : _24.widgetContainerSettings) === null || _25 === void 0 ? void 0 : _25.margin) ? this.embedOptions.widgetContainerSettings.margin : !this._isNullOrUndefined((_29 = (_28 = (_27 = (_26 = this.embedOptions) === null || _26 === void 0 ? void 0 : _26.settings) === null || _27 === void 0 ? void 0 : _27.viewer) === null || _28 === void 0 ? void 0 : _28.widgetContainer) === null || _29 === void 0 ? void 0 : _29.margin) ? (_31 = (_30 = this.embedOptions.settings.viewer) === null || _30 === void 0 ? void 0 : _30.widgetContainer) === null || _31 === void 0 ? void 0 : _31.margin : null,
                            boxShadow: !this._isEmptyOrSpaces((_33 = (_32 = this.embedOptions) === null || _32 === void 0 ? void 0 : _32.widgetContainerSettings) === null || _33 === void 0 ? void 0 : _33.boxShadow) ? this.embedOptions.widgetContainerSettings.boxShadow : !this._isEmptyOrSpaces((_37 = (_36 = (_35 = (_34 = this.embedOptions) === null || _34 === void 0 ? void 0 : _34.settings) === null || _35 === void 0 ? void 0 : _35.viewer) === null || _36 === void 0 ? void 0 : _36.widgetContainer) === null || _37 === void 0 ? void 0 : _37.boxShadow) ? (_39 = (_38 = this.embedOptions.settings.viewer) === null || _38 === void 0 ? void 0 : _38.widgetContainer) === null || _39 === void 0 ? void 0 : _39.boxShadow : null
                        },
                        viewDataSettings: {
                            checkShowAllColumns: typeof ((_41 = (_40 = this.embedOptions.dashboardSettings) === null || _40 === void 0 ? void 0 : _40.viewDataSettings) === null || _41 === void 0 ? void 0 : _41.showAllColumns) === 'boolean' ? this.embedOptions.dashboardSettings.viewDataSettings.showAllColumns : (_44 = (_43 = (_42 = this.embedOptions.settings) === null || _42 === void 0 ? void 0 : _42.viewData) === null || _43 === void 0 ? void 0 : _43.allColumns) !== null && _44 !== void 0 ? _44 : false
                        },
                        viewDataActions: {
                            allowExporting: typeof ((_46 = (_45 = this.embedOptions.dashboardSettings) === null || _45 === void 0 ? void 0 : _45.viewDataSettings) === null || _46 === void 0 ? void 0 : _46.enableExporting) === 'boolean' ? this.embedOptions.dashboardSettings.viewDataSettings.enableExporting : (_49 = (_48 = (_47 = this.embedOptions.settings) === null || _47 === void 0 ? void 0 : _47.viewData) === null || _48 === void 0 ? void 0 : _48.exporting) !== null && _49 !== void 0 ? _49 : true,
                            allowColumnSelection: typeof ((_51 = (_50 = this.embedOptions.dashboardSettings) === null || _50 === void 0 ? void 0 : _50.viewDataSettings) === null || _51 === void 0 ? void 0 : _51.enableColumnSelection) === 'boolean' ? this.embedOptions.dashboardSettings.viewDataSettings.enableColumnSelection : (_54 = (_53 = (_52 = this.embedOptions.settings) === null || _52 === void 0 ? void 0 : _52.viewData) === null || _53 === void 0 ? void 0 : _53.columnSelection) !== null && _54 !== void 0 ? _54 : true
                        },
                        dashboardThemeSettings: {
                            appearance: this._resolveThemeString((_57 = (_56 = (_55 = this.embedOptions) === null || _55 === void 0 ? void 0 : _55.settings) === null || _56 === void 0 ? void 0 : _56.theme) === null || _57 === void 0 ? void 0 : _57.appearance, (_60 = (_59 = (_58 = this.embedOptions) === null || _58 === void 0 ? void 0 : _58.dashboardSettings) === null || _59 === void 0 ? void 0 : _59.themeSettings) === null || _60 === void 0 ? void 0 : _60.appearance, 'light'),
                            applicationTheme: this._resolveThemeString((_63 = (_62 = (_61 = this.embedOptions) === null || _61 === void 0 ? void 0 : _61.settings) === null || _62 === void 0 ? void 0 : _62.theme) === null || _63 === void 0 ? void 0 : _63.application, (_66 = (_65 = (_64 = this.embedOptions) === null || _64 === void 0 ? void 0 : _64.dashboardSettings) === null || _65 === void 0 ? void 0 : _65.themeSettings) === null || _66 === void 0 ? void 0 : _66.application, null),
                            dashboardTheme: this._resolveThemeString((_69 = (_68 = (_67 = this.embedOptions) === null || _67 === void 0 ? void 0 : _67.settings) === null || _68 === void 0 ? void 0 : _68.theme) === null || _69 === void 0 ? void 0 : _69.dashboard, (_71 = (_70 = this.embedOptions.dashboardSettings) === null || _70 === void 0 ? void 0 : _70.themeSettings) === null || _71 === void 0 ? void 0 : _71.dashboard, localTheme ? 'boldBITheme' : null)
                        },
                        hideMetrics: typeof ((_72 = this.embedOptions.dashboardSettings) === null || _72 === void 0 ? void 0 : _72.showMetrics) === 'boolean' ? !this.embedOptions.dashboardSettings.showMetrics : typeof ((_74 = (_73 = this.embedOptions.settings) === null || _73 === void 0 ? void 0 : _73.viewer) === null || _74 === void 0 ? void 0 : _74.metrics) === 'boolean' ? !this.embedOptions.settings.viewer.metrics : false,
                        widgets: this._getWidgetFilterInfo(),
                        showConfirmPublishPopup: true,
                        actionComplete: function (arg) {
                            that._onBoldBIDashboardInstaceActionComplete(arg);
                        },
                        reportOpened: function (arg) {
                            that._onBoldBIDashboardInstaceReportOpen(arg);
                        },
                        performNavigateToDashboard: function (arg) {
                            that._onBoldBIDashboardInstanceNavigateToDashboard(arg);
                        },
                        beforeBannerIconRender: function (arg) {
                            that._onBoldBIDashboardBeforeBannerIconRender(arg, embedResponse);
                        },
                        beforeOtherOptionContextMenuRender: function (arg) {
                            that._onBoldBIDashboardBeforeOtherOptionContextMenuRender(arg);
                        },
                        _onSaveFilter: function (arg) {
                            that._onBoldBIDashboardSaveFilter(arg);
                        },
                        _onSaveAsFilter: function (arg) {
                            that._onBoldBIDashboardSaveAsFilter(arg);
                        },
                        _onViewSavedFilters: function (arg) {
                            that._onBoldBIDashboardOpenViewSection(arg);
                        },
                        onBannerIconClick: function (arg) {
                            that._onBoldBIDashboardBannerIconClick(arg);
                        },
                        getModelDataForDashboard: function (arg) {
                            that._onGetLinkedDashboardDetails(arg);
                        },
                        beforeWidgetIconRendered: function (arg) {
                            that._onBoldBIDashboardBeforeWidgetIconRendered(arg);
                        },
                        onWidgetIconClick: function (arg) {
                            that._onBoldBIDashboardWidgetIconClick(arg);
                        },
                        _onFavoriteStateChange: function (arg) {
                            that._onBoldBIDashboardUpdatefavorite(arg);
                        },
                        beforeNavigateUrlLinking: function (arg) {
                            that._onBoldBIBeforeNavigateUrlLinking(arg);
                        },
                        beforeViewdataIconRender: function (arg) {
                            that._onBoldBIBeforeViewdataIconRender(arg);
                        },
                        beforeControlMenuOpen: function (arg) {
                            that._onBoldBIBeforeControlMenuOpen(arg);
                        },
                        beforeDashboardMobileMenuOpen: function (arg) {
                            that._onBoldBIBeforeDashboardMobileMenuOpen(arg);
                        },
                        ajaxBeforeLoad: function (arg) {
                            that._onBoldBIAjaxBeforeLoad(arg);
                        },
                        beforeDesignerToolbarButtonsRendered: function (arg) {
                            that._onBoldBIbeforeDesignerToolbarButtonsRendered(arg);
                        },
                        onControlMenuClick: function (arg) {
                            that._onBoldBIonControlMenuClick(arg);
                        },
                        beforeDatasourceToolbarButtonsRendered: function (arg) {
                            that._onBoldBIbeforeDatasourceToolbarButtonsRendered(arg);
                        },
                        beforeDatasourceToolbarIconsRendered: function (arg) {
                            that._onBoldBIbeforeDatasourceToolbarIconsRendered(arg);
                        },
                        beforeDesignerToolbarIconsRendered: function (arg) {
                            that._onBoldBIbeforeDesignerToolbarIconsRendered(arg);
                        },
                        toolbarClick: function (arg) {
                            that._onBoldBItoolbarClick(arg);
                        },
                        beforeWidgetItemsListed: function (arg) {
                            that._onBoldBIbeforeWidgetItemsListed(arg);
                        },
                        beforeWidgetLayoutRender: function (args) {
                            that._onBoldBIbeforeWidgetLayoutRender(args);
                        }
                    };
                    if (isViewMode || this.embedOptions.mode == BoldBI.Mode.AIAssistant) {
                        dashboardOptions.filterOverviewSettings = {
                            showSaveIcon: typeof ((_76 = (_75 = this.embedOptions.dashboardSettings) === null || _75 === void 0 ? void 0 : _75.filterOverviewSettings) === null || _76 === void 0 ? void 0 : _76.showSaveIcon) === 'boolean' ? (_78 = (_77 = this.embedOptions.dashboardSettings) === null || _77 === void 0 ? void 0 : _77.filterOverviewSettings) === null || _78 === void 0 ? void 0 : _78.showSaveAsIcon : (_82 = (_81 = (_80 = (_79 = this.embedOptions.settings) === null || _79 === void 0 ? void 0 : _79.viewer) === null || _80 === void 0 ? void 0 : _80.filterOverview) === null || _81 === void 0 ? void 0 : _81.save) !== null && _82 !== void 0 ? _82 : false,
                            showSaveAsIcon: typeof ((_84 = (_83 = this.embedOptions.dashboardSettings) === null || _83 === void 0 ? void 0 : _83.filterOverviewSettings) === null || _84 === void 0 ? void 0 : _84.showSaveAsIcon) === 'boolean' ? (_86 = (_85 = this.embedOptions.dashboardSettings) === null || _85 === void 0 ? void 0 : _85.filterOverviewSettings) === null || _86 === void 0 ? void 0 : _86.showSaveAsIcon : (_90 = (_89 = (_88 = (_87 = this.embedOptions.settings) === null || _87 === void 0 ? void 0 : _87.viewer) === null || _88 === void 0 ? void 0 : _88.filterOverview) === null || _89 === void 0 ? void 0 : _89.saveAs) !== null && _90 !== void 0 ? _90 : false,
                            showViewSavedFilterIcon: typeof ((_92 = (_91 = this.embedOptions.dashboardSettings) === null || _91 === void 0 ? void 0 : _91.filterOverviewSettings) === null || _92 === void 0 ? void 0 : _92.showViewSavedFilterIcon) === 'boolean' ? (_94 = (_93 = this.embedOptions.dashboardSettings) === null || _93 === void 0 ? void 0 : _93.filterOverviewSettings) === null || _94 === void 0 ? void 0 : _94.showViewSavedFilterIcon : (_98 = (_97 = (_96 = (_95 = this.embedOptions.settings) === null || _95 === void 0 ? void 0 : _95.viewer) === null || _96 === void 0 ? void 0 : _96.filterOverview) === null || _97 === void 0 ? void 0 : _97.viewSavedFilter) !== null && _98 !== void 0 ? _98 : false,
                            viewId: !this._isNullOrUndefined((_99 = this.embedOptions.dashboardSettings) === null || _99 === void 0 ? void 0 : _99.filterOverviewSettings) && !this._isEmptyOrSpaces(this.embedOptions.dashboardSettings.filterOverviewSettings.viewId) ? this.embedOptions.dashboardSettings.filterOverviewSettings.viewId : !this._isNullOrUndefined((_101 = (_100 = this.embedOptions.settings) === null || _100 === void 0 ? void 0 : _100.viewer) === null || _101 === void 0 ? void 0 : _101.filterOverview) && !this._isEmptyOrSpaces(this.embedOptions.settings.viewer.filterOverview.viewId) ? this.embedOptions.settings.viewer.filterOverview.viewId : null,
                            viewName: !this._isNullOrUndefined((_102 = this.embedOptions.dashboardSettings) === null || _102 === void 0 ? void 0 : _102.filterOverviewSettings) && !this._isEmptyOrSpaces(this.embedOptions.dashboardSettings.filterOverviewSettings.viewName) ? this.embedOptions.dashboardSettings.filterOverviewSettings.viewName : !this._isNullOrUndefined((_104 = (_103 = this.embedOptions.settings) === null || _103 === void 0 ? void 0 : _103.viewer) === null || _104 === void 0 ? void 0 : _104.filterOverview) && !this._isEmptyOrSpaces(this.embedOptions.settings.viewer.filterOverview.viewName) ? this.embedOptions.settings.viewer.filterOverview.viewName : null
                        };
                    }
                    const hasSingleDashboardId = isDesignMode || (isViewMode &&
                        !this._isEmptyOrSpaces(this.embedOptions.dashboardId) &&
                        (!Array.isArray(this.embedOptions.dashboardIds) || this.embedOptions.dashboardIds.length === 0) &&
                        this._isEmptyOrSpaces(this.embedOptions.pinboardName) &&
                        (!Array.isArray(this.pinboardIds) || this.pinboardIds.length === 0));
                    if (isViewMode || isDesignMode) {
                        const dashboardExperienceSettings = (_105 = this.embedOptions.settings) === null || _105 === void 0 ? void 0 : _105.dashboardExperience;
                        const widgetProgressSettings = dashboardExperienceSettings === null || dashboardExperienceSettings === void 0 ? void 0 : dashboardExperienceSettings.widgetProgress;
                        const widgetsPanelSettings = (_107 = (_106 = this.embedOptions.settings) === null || _106 === void 0 ? void 0 : _106.designer) === null || _107 === void 0 ? void 0 : _107.widgetsPanel;
                        const displayMode = typeof (widgetsPanelSettings === null || widgetsPanelSettings === void 0 ? void 0 : widgetsPanelSettings.displayMode) === 'string' && !this._isEmptyOrSpaces(widgetsPanelSettings.displayMode) ? widgetsPanelSettings.displayMode : enum_1.WidgetPanelDisplayMode.Both;
                        const getBooleanSetting = function (value) {
                            return hasSingleDashboardId ? typeof value === 'boolean' ? value : true : false;
                        };
                        const customErrorMessage = (_108 = this.embedOptions.settings) === null || _108 === void 0 ? void 0 : _108.customErrorMessage;
                        dashboardOptions.configInfo = Object.assign(Object.assign({}, dashboardOptions.configInfo), { Designer: Object.assign(Object.assign({}, (_109 = dashboardOptions.configInfo) === null || _109 === void 0 ? void 0 : _109.Designer), { DashboardExperience: {
                                    EnableSkeletonLoading: getBooleanSetting(dashboardExperienceSettings === null || dashboardExperienceSettings === void 0 ? void 0 : dashboardExperienceSettings.enableSkeletonLoading),
                                    WidgetProgress: {
                                        ShowInBanner: getBooleanSetting(widgetProgressSettings === null || widgetProgressSettings === void 0 ? void 0 : widgetProgressSettings.showInBanner),
                                        ShowInDetailsView: getBooleanSetting(widgetProgressSettings === null || widgetProgressSettings === void 0 ? void 0 : widgetProgressSettings.showInDetailsView),
                                        ShowInWidgets: getBooleanSetting(widgetProgressSettings === null || widgetProgressSettings === void 0 ? void 0 : widgetProgressSettings.showInWidgets)
                                    },
                                    WidgetPanel: {
                                        EnableModernLayout: getBooleanSetting(widgetsPanelSettings === null || widgetsPanelSettings === void 0 ? void 0 : widgetsPanelSettings.enableModernLayout),
                                        DisplayMode: displayMode
                                    }
                                }, CustomErrorMessage: {
                                    CustomMessage: (_110 = customErrorMessage === null || customErrorMessage === void 0 ? void 0 : customErrorMessage.customMessage) !== null && _110 !== void 0 ? _110 : ''
                                } }) });
                    }
                    if (this.loadMultipleWidget) {
                        var widgetList = this.embedOptions.widgetList;
                        widgetList.forEach((widget) => {
                            const childDiv = document.createElement("div");
                            childDiv.id = `${widget.containerId}_embeddedbi`;
                            childDiv.style.width = "100%";
                            childDiv.style.height = "100%";
                            var isWidgetContainerExist = document.getElementById(widget.containerId);
                            if (isWidgetContainerExist) {
                                isWidgetContainerExist.append(childDiv);
                            }
                        });
                        const parsedWidgetMap = typeof responseInfo.Data.WidgetList === 'string' ? JSON.parse(responseInfo.Data.WidgetList) : responseInfo.Data.WidgetList;
                        const widgetMap = {};
                        Object.keys(parsedWidgetMap).forEach((key) => {
                            widgetMap[key.toLowerCase()] = parsedWidgetMap[key];
                        });
                        const updatedWidgetList = widgetList.map(widget => {
                            const widgetKey = widget.widgetName.toLowerCase();
                            const widgetId = widgetMap[widgetKey] || '';
                            return {
                                widgetId,
                                container: `${widget.containerId}_embeddedbi`
                            };
                        });
                        dashboardOptions.loadMultipleWidget = this.loadMultipleWidget;
                        dashboardOptions.multipleWidgetsCollection = updatedWidgetList;
                    }
                    else {
                        dashboardOptions.loadMultipleWidget = false;
                        dashboardOptions.multipleWidgetsCollection = [];
                    }
                    if (this.embedOptions.widgetList == '') {
                        dashboardOptions.actionBegin = function (arg) {
                            that._onBoldBIDashboardInstaceActionBegin(arg, embedContainerId);
                        };
                    }
                    if ((this.embedOptions.mode == BoldBI.Mode.View && !this.isWidgetMode && !this.isMultipleWidgetMode && !this.isPinboardRendering) || this.embedOptions.mode == BoldBI.Mode.Design || this.embedOptions.mode == BoldBI.Mode.AIAssistant) {
                        dashboardOptions.languageSettings = {
                            hideLanguageDropdown: typeof ((_111 = this.embedOptions.languageSettings) === null || _111 === void 0 ? void 0 : _111.hideLanguageDropdown) === 'boolean' ? this.embedOptions.languageSettings.hideLanguageDropdown : (_114 = (_113 = (_112 = this.embedOptions.settings) === null || _112 === void 0 ? void 0 : _112.language) === null || _113 === void 0 ? void 0 : _113.hideDropdown) !== null && _114 !== void 0 ? _114 : false,
                            languageCode: !this._isEmptyOrSpaces((_116 = (_115 = this.embedOptions) === null || _115 === void 0 ? void 0 : _115.languageSettings) === null || _116 === void 0 ? void 0 : _116.languageCode) ? this.embedOptions.languageSettings.languageCode : !this._isEmptyOrSpaces((_119 = (_118 = (_117 = this.embedOptions) === null || _117 === void 0 ? void 0 : _117.settings) === null || _118 === void 0 ? void 0 : _118.language) === null || _119 === void 0 ? void 0 : _119.code) ? this.embedOptions.settings.language.code : ''
                        };
                        dashboardOptions.customBrandSettings = {
                            hideHelpLink: typeof ((_120 = this.embedOptions.customBrandSettings) === null || _120 === void 0 ? void 0 : _120.hideHelpLink) === 'boolean' ? this.embedOptions.customBrandSettings.hideHelpLink : (_123 = (_122 = (_121 = this.embedOptions.settings) === null || _121 === void 0 ? void 0 : _121.brand) === null || _122 === void 0 ? void 0 : _122.hideHelpLink) !== null && _123 !== void 0 ? _123 : false,
                            customBrandName: !this._isEmptyOrSpaces((_125 = (_124 = this.embedOptions) === null || _124 === void 0 ? void 0 : _124.customBrandSettings) === null || _125 === void 0 ? void 0 : _125.customBrandName) ? this.embedOptions.customBrandSettings.customBrandName : !this._isEmptyOrSpaces((_128 = (_127 = (_126 = this.embedOptions) === null || _126 === void 0 ? void 0 : _126.settings) === null || _127 === void 0 ? void 0 : _127.brand) === null || _128 === void 0 ? void 0 : _128.name) ? this.embedOptions.settings.brand.name : '',
                            customDomain: !this._isEmptyOrSpaces((_130 = (_129 = this.embedOptions) === null || _129 === void 0 ? void 0 : _129.customBrandSettings) === null || _130 === void 0 ? void 0 : _130.customDomain) ? this.embedOptions.customBrandSettings.customDomain : !this._isEmptyOrSpaces((_133 = (_132 = (_131 = this.embedOptions) === null || _131 === void 0 ? void 0 : _131.settings) === null || _132 === void 0 ? void 0 : _132.brand) === null || _133 === void 0 ? void 0 : _133.domain) ? this.embedOptions.settings.brand.domain : ''
                        };
                    }
                    if (!this.embedOptions.enableDomainMasking) {
                        if ((this.embedOptions.mode == BoldBI.Mode.View && !this.isPinboardRendering) || this.embedOptions.mode == BoldBI.Mode.Design) {
                            dashboardOptions.enableMobileView = this.restrictMobileView;
                            if (!this.embedOptions.isPublicDashboard && !this.embedOptions.embedToken && embedResponse.IsAnonymousUser) {
                                dashboardOptions.anonymousUserEmail = embedResponse.email;
                            }
                        }
                    }
                    if (this.embedOptions.mode == BoldBI.Mode.Design) {
                        if ((this.authToken && !this.embedOptions.dashboardId) || (!this.authToken && !this.embedOptions.enableDomainMasking && !this._isNullOrUndefined(embedResponse) && embedResponse.ItemDetail.IsDraft)) {
                            dashboardOptions.dashboardPath = '';
                            if (typeof this.embedOptions.datasourceId === 'string' &&
                                !this._isEmptyOrSpaces(this.embedOptions.datasourceId)) {
                                dashboardOptions.datasource = this.embedOptions.datasourceId;
                            }
                        }
                        const datasourceId = !this._isNullOrUndefined(embedResponse) && !this.embedOptions.enableDomainMasking && !this._isEmptyOrSpaces(embedResponse.DatasourceId) ? embedResponse.DatasourceId : '';
                        if (!this._isEmptyOrSpaces(datasourceId)) {
                            dashboardOptions.datasource = datasourceId;
                        }
                        const datasourcesValue = Array.isArray((_134 = this.embedOptions) === null || _134 === void 0 ? void 0 : _134.datasources) && this.embedOptions.datasources.length > 0
                            ? this.embedOptions.datasources
                            : Array.isArray((_136 = (_135 = this.embedOptions) === null || _135 === void 0 ? void 0 : _135.settings) === null || _136 === void 0 ? void 0 : _136.datasources) && this.embedOptions.settings.datasources.length > 0
                                ? this.embedOptions.settings.datasources
                                : [];
                        dashboardOptions.datasources = datasourcesValue;
                        dashboardOptions.disableAutoRecover = this.disableAutoRecover;
                        dashboardOptions.schedule = {
                            endPoint: this.scheduleEndpointUrl,
                            summaryText: ''
                        };
                        dashboardOptions.serverSettings = {
                            isAdmin: !this.embedOptions.enableDomainMasking ? typeof (embedResponse.IsAdmin) == 'undefined' ? false : embedResponse.IsAdmin : false
                        };
                        dashboardOptions.intermediateDbStatus = this.embedOptions.enableDomainMasking ? undefined : embedResponse.IntermediateDbStatus; //true
                        dashboardOptions.connectionList = this.embedOptions.enableDomainMasking ? undefined : embedResponse.ConnectionList; //""
                        dashboardOptions.isAllowUserToCreateDatasource = this.embedOptions.enableDomainMasking ? undefined : embedResponse.CanCreateDatasource; //true
                        dashboardOptions.enablePublicDashboardSetting = false;
                        dashboardOptions.beforeNavigateToDashboard = function (arg) {
                            that._onBoldBIBeforeNavigateToDashboard(arg);
                        };
                        dashboardOptions.toolbarSettings = {
                            showToolbar: typeof ((_137 = this.embedOptions.toolbarSettings) === null || _137 === void 0 ? void 0 : _137.showToolbar) === 'boolean' ? this.embedOptions.toolbarSettings.showToolbar : (_141 = (_140 = (_139 = (_138 = this.embedOptions.settings) === null || _138 === void 0 ? void 0 : _138.designer) === null || _139 === void 0 ? void 0 : _139.toolbar) === null || _140 === void 0 ? void 0 : _140.enabled) !== null && _141 !== void 0 ? _141 : true
                        };
                        dashboardOptions.predefinedWidgets = {
                            categoryName: !this._isEmptyOrSpaces((_143 = (_142 = this.embedOptions) === null || _142 === void 0 ? void 0 : _142.preConfiguredWidgets) === null || _143 === void 0 ? void 0 : _143.categoryName) ? this.embedOptions.preConfiguredWidgets.categoryName : !this._isEmptyOrSpaces((_147 = (_146 = (_145 = (_144 = this.embedOptions) === null || _144 === void 0 ? void 0 : _144.settings) === null || _145 === void 0 ? void 0 : _145.designer) === null || _146 === void 0 ? void 0 : _146.preConfiguredWidgets) === null || _147 === void 0 ? void 0 : _147.categoryName) ? this.embedOptions.settings.designer.preConfiguredWidgets.categoryName : '',
                            dashboardId: !this._isEmptyOrSpaces((_149 = (_148 = this.embedOptions) === null || _148 === void 0 ? void 0 : _148.preConfiguredWidgets) === null || _149 === void 0 ? void 0 : _149.dashboardId) ? this.embedOptions.preConfiguredWidgets.dashboardId : !this._isEmptyOrSpaces((_153 = (_152 = (_151 = (_150 = this.embedOptions) === null || _150 === void 0 ? void 0 : _150.settings) === null || _151 === void 0 ? void 0 : _151.designer) === null || _152 === void 0 ? void 0 : _152.preConfiguredWidgets) === null || _153 === void 0 ? void 0 : _153.dashboardId) ? this.embedOptions.settings.designer.preConfiguredWidgets.dashboardId : ''
                        };
                        if (this.embedOptions.environment == BoldBI.Environment.Enterprise) {
                            dashboardOptions.configuration = this.embedOptions.enableDomainMasking ? ' ' : this.rootUrl + '/cdn/scripts/designer/settings/' + embedResponse.Branding + '/settings.min.js';
                        }
                        else {
                            dashboardOptions.configuration = this.cdnLink + '/scripts/settings/' + embedResponse.Branding + '/settings.min.js';
                        }
                        dashboardOptions.designerSettings = {
                            widgetsPanel: {
                                hideExistingWidgets: typeof ((_155 = (_154 = this.embedOptions.dashboardSettings) === null || _154 === void 0 ? void 0 : _154.widgetsPanel) === null || _155 === void 0 ? void 0 : _155.hideExistingWidgets) === 'boolean' ? this.embedOptions.dashboardSettings.widgetsPanel.hideExistingWidgets : (_159 = (_158 = (_157 = (_156 = this.embedOptions.settings) === null || _156 === void 0 ? void 0 : _156.designer) === null || _157 === void 0 ? void 0 : _157.widgetsPanel) === null || _158 === void 0 ? void 0 : _158.hideExistingWidgets) !== null && _159 !== void 0 ? _159 : false,
                                hideDefaultWidgets: typeof ((_161 = (_160 = this.embedOptions.dashboardSettings) === null || _160 === void 0 ? void 0 : _160.widgetsPanel) === null || _161 === void 0 ? void 0 : _161.hideDefaultWidgets) === 'boolean' ? this.embedOptions.dashboardSettings.widgetsPanel.hideDefaultWidgets : (_165 = (_164 = (_163 = (_162 = this.embedOptions.settings) === null || _162 === void 0 ? void 0 : _162.designer) === null || _163 === void 0 ? void 0 : _163.widgetsPanel) === null || _164 === void 0 ? void 0 : _164.hideDefaultWidgets) !== null && _165 !== void 0 ? _165 : false,
                                defaultPanelDisplayText: ((_167 = (_166 = this.embedOptions.settings) === null || _166 === void 0 ? void 0 : _166.designer) === null || _167 === void 0 ? void 0 : _167.widgetsPanel) ? (_169 = (_168 = this.embedOptions.settings) === null || _168 === void 0 ? void 0 : _168.designer) === null || _169 === void 0 ? void 0 : _169.widgetsPanel.defaultPanelDisplayText : '',
                                existingPanelDisplayText: ((_171 = (_170 = this.embedOptions.settings) === null || _170 === void 0 ? void 0 : _170.designer) === null || _171 === void 0 ? void 0 : _171.widgetsPanel) ? (_173 = (_172 = this.embedOptions.settings) === null || _172 === void 0 ? void 0 : _172.designer) === null || _173 === void 0 ? void 0 : _173.widgetsPanel.existingPanelDisplayText : '',
                                defaultPanelSearchPlaceholder: ((_175 = (_174 = this.embedOptions.settings) === null || _174 === void 0 ? void 0 : _174.designer) === null || _175 === void 0 ? void 0 : _175.widgetsPanel) ? (_177 = (_176 = this.embedOptions.settings) === null || _176 === void 0 ? void 0 : _176.designer) === null || _177 === void 0 ? void 0 : _177.widgetsPanel.defaultPanelSearchPlaceholder : '',
                                existingPanelSearchPlaceholder: ((_179 = (_178 = this.embedOptions.settings) === null || _178 === void 0 ? void 0 : _178.designer) === null || _179 === void 0 ? void 0 : _179.widgetsPanel) ? (_181 = (_180 = this.embedOptions.settings) === null || _180 === void 0 ? void 0 : _180.designer) === null || _181 === void 0 ? void 0 : _181.widgetsPanel.existingPanelSearchPlaceholder : '',
                                existingDashboards: Array.isArray((_183 = (_182 = this.embedOptions.dashboardSettings) === null || _182 === void 0 ? void 0 : _182.widgetsPanel) === null || _183 === void 0 ? void 0 : _183.existingDashboards) && this.embedOptions.dashboardSettings.widgetsPanel.existingDashboards.length > 0 ? this.embedOptions.dashboardSettings.widgetsPanel.existingDashboards : Array.isArray((_186 = (_185 = (_184 = this.embedOptions.settings) === null || _184 === void 0 ? void 0 : _184.designer) === null || _185 === void 0 ? void 0 : _185.widgetsPanel) === null || _186 === void 0 ? void 0 : _186.existingDashboards) && this.embedOptions.settings.designer.widgetsPanel.existingDashboards.length > 0 ? this.embedOptions.settings.designer.widgetsPanel.existingDashboards : [],
                                dragAndDropSettings: {
                                    rowSpan: (_191 = (_190 = (_189 = (_188 = (_187 = this.embedOptions.settings) === null || _187 === void 0 ? void 0 : _187.designer) === null || _188 === void 0 ? void 0 : _188.widgetsPanel) === null || _189 === void 0 ? void 0 : _189.dragAndDropSettings) === null || _190 === void 0 ? void 0 : _190.rowSpan) !== null && _191 !== void 0 ? _191 : null,
                                    columnSpan: (_196 = (_195 = (_194 = (_193 = (_192 = this.embedOptions.settings) === null || _192 === void 0 ? void 0 : _192.designer) === null || _193 === void 0 ? void 0 : _193.widgetsPanel) === null || _194 === void 0 ? void 0 : _194.dragAndDropSettings) === null || _195 === void 0 ? void 0 : _195.columnSpan) !== null && _196 !== void 0 ? _196 : null,
                                    isWidgetMode: (_201 = (_200 = (_199 = (_198 = (_197 = this.embedOptions.settings) === null || _197 === void 0 ? void 0 : _197.designer) === null || _198 === void 0 ? void 0 : _198.widgetsPanel) === null || _199 === void 0 ? void 0 : _199.dragAndDropSettings) === null || _200 === void 0 ? void 0 : _200.isWidgetMode) !== null && _201 !== void 0 ? _201 : false
                                }
                            },
                            dataSourceConfig: {
                                hideDataSourceConfig: typeof ((_203 = (_202 = this.embedOptions.dashboardSettings) === null || _202 === void 0 ? void 0 : _202.dataSourceConfig) === null || _203 === void 0 ? void 0 : _203.hideDataSourceConfig) === 'boolean' ? this.embedOptions.dashboardSettings.dataSourceConfig.hideDataSourceConfig : (_207 = (_206 = (_205 = (_204 = this.embedOptions.settings) === null || _204 === void 0 ? void 0 : _204.designer) === null || _205 === void 0 ? void 0 : _205.dataSourceConfig) === null || _206 === void 0 ? void 0 : _206.hideDataSourceConfig) !== null && _207 !== void 0 ? _207 : false,
                                hideSampleDataSources: typeof ((_209 = (_208 = this.embedOptions.dashboardSettings) === null || _208 === void 0 ? void 0 : _208.dataSourceConfig) === null || _209 === void 0 ? void 0 : _209.hideSampleDataSources) === 'boolean' ? this.embedOptions.dashboardSettings.dataSourceConfig.hideSampleDataSources : (_213 = (_212 = (_211 = (_210 = this.embedOptions.settings) === null || _210 === void 0 ? void 0 : _210.designer) === null || _211 === void 0 ? void 0 : _211.dataSourceConfig) === null || _212 === void 0 ? void 0 : _212.hideSampleDataSources) !== null && _213 !== void 0 ? _213 : false,
                                hideDataSourceList: typeof ((_215 = (_214 = this.embedOptions.dashboardSettings) === null || _214 === void 0 ? void 0 : _214.dataSourceConfig) === null || _215 === void 0 ? void 0 : _215.hideDataSourceList) === 'boolean' ? this.embedOptions.dashboardSettings.dataSourceConfig.hideDataSourceList : (_219 = (_218 = (_217 = (_216 = this.embedOptions.settings) === null || _216 === void 0 ? void 0 : _216.designer) === null || _217 === void 0 ? void 0 : _217.dataSourceConfig) === null || _218 === void 0 ? void 0 : _218.hideDataSourceList) !== null && _219 !== void 0 ? _219 : false,
                                hideExpression: typeof ((_221 = (_220 = this.embedOptions.dashboardSettings) === null || _220 === void 0 ? void 0 : _220.dataSourceConfig) === null || _221 === void 0 ? void 0 : _221.hideExpression) === 'boolean' ? this.embedOptions.dashboardSettings.dataSourceConfig.hideExpression : (_225 = (_224 = (_223 = (_222 = this.embedOptions.settings) === null || _222 === void 0 ? void 0 : _222.designer) === null || _223 === void 0 ? void 0 : _223.dataSourceConfig) === null || _224 === void 0 ? void 0 : _224.hideExpression) !== null && _225 !== void 0 ? _225 : false
                            },
                            hidePropertySettingIcon: (_227 = (_226 = this.embedOptions.settings) === null || _226 === void 0 ? void 0 : _226.designer) === null || _227 === void 0 ? void 0 : _227.hideSettings
                        };
                        dashboardOptions.userSettings = {
                            hidePreviewAs: typeof ((_228 = this.embedOptions.dashboardSettings) === null || _228 === void 0 ? void 0 : _228.showPreviewAs) === 'boolean' ? !this.embedOptions.dashboardSettings.showPreviewAs : !((_231 = (_230 = (_229 = this.embedOptions.settings) === null || _229 === void 0 ? void 0 : _229.designer) === null || _230 === void 0 ? void 0 : _230.previewAs) !== null && _231 !== void 0 ? _231 : true)
                        };
                    }
                    if (this.embedOptions.mode == BoldBI.Mode.Connection) {
                        dashboardOptions.connectionList = embedResponse.ConnectionList;
                    }
                    if (this.embedOptions.mode == BoldBI.Mode.DataSource) {
                        dashboardOptions.itemId = (this._isNullOrUndefined(this.authToken) || this._isEmptyOrSpaces(this.authToken)) ? embedResponse.ItemDetail.Id : this.embedOptions.datasourceId;
                        dashboardOptions.datasourceName = (this._isNullOrUndefined(this.authToken) || this._isEmptyOrSpaces(this.authToken)) ? embedResponse.ItemDetail.Name : this.embedOptions.datasourceName;
                        dashboardOptions.datasource = (this._isNullOrUndefined(this.authToken) || this._isEmptyOrSpaces(this.authToken)) ? embedResponse.ItemDetail.Id : this.embedOptions.datasourceId;
                    }
                    this.isMultipleWidgetMode = (this.embedOptions.widgetList == '') ? false : this.isMultipleWidgetMode;
                    dashboardOptions.isPinWidget = this.isWidgetMode;
                    dashboardOptions.widgetId = this.isWidgetMode ? ((this._isNullOrUndefined(this.authToken) || this._isEmptyOrSpaces(this.authToken)) ? embedResponse.WidgetId : this.widgetName) : '';
                    const dashboardHeader = typeof ((_232 = this.embedOptions.dashboardSettings) === null || _232 === void 0 ? void 0 : _232.showHeader) === 'boolean' ? this.embedOptions.dashboardSettings.showHeader : (_235 = (_234 = (_233 = this.embedOptions.settings) === null || _233 === void 0 ? void 0 : _233.viewer) === null || _234 === void 0 ? void 0 : _234.header) !== null && _235 !== void 0 ? _235 : true;
                    if (dashboardHeader == false) {
                        dashboardOptions.isHideHeader = true;
                    }
                    else {
                        dashboardOptions.isHideHeader = false;
                    }
                    if (this.isMultiTab) {
                        dashboardOptions.dashboardSettings = {
                            parentId: this.parentDbrdId,
                            isMultiTab: this.parentDbrdId == null || this.parentDbrdId === '' ? false : true
                        };
                    }
                    const dynamicConnectionEnabled = typeof ((_236 = this.embedOptions.dynamicConnection) === null || _236 === void 0 ? void 0 : _236.isEnabled) === 'boolean' ? this.embedOptions.dynamicConnection.isEnabled : (_239 = (_238 = (_237 = this.embedOptions.settings) === null || _237 === void 0 ? void 0 : _237.dynamicConnection) === null || _238 === void 0 ? void 0 : _238.enabled) !== null && _239 !== void 0 ? _239 : false;
                    if (dynamicConnectionEnabled) {
                        dashboardOptions.customIdentity = !this._isEmptyOrSpaces((_241 = (_240 = this.embedOptions) === null || _240 === void 0 ? void 0 : _240.dynamicConnection) === null || _241 === void 0 ? void 0 : _241.identity) ? this.embedOptions.dynamicConnection.identity : !this._isEmptyOrSpaces((_244 = (_243 = (_242 = this.embedOptions) === null || _242 === void 0 ? void 0 : _242.settings) === null || _243 === void 0 ? void 0 : _243.dynamicConnection) === null || _244 === void 0 ? void 0 : _244.identity) ? this.embedOptions.settings.dynamicConnection.identity : '';
                    }
                    const refreshSettingsEnbaled = typeof ((_245 = this.embedOptions.autoRefreshSettings) === null || _245 === void 0 ? void 0 : _245.enabled) === 'boolean' ? (_246 = this.embedOptions.autoRefreshSettings) === null || _246 === void 0 ? void 0 : _246.enabled : (_250 = (_249 = (_248 = (_247 = this.embedOptions.settings) === null || _247 === void 0 ? void 0 : _247.viewer) === null || _248 === void 0 ? void 0 : _248.autoRefresh) === null || _249 === void 0 ? void 0 : _249.enabled) !== null && _250 !== void 0 ? _250 : false;
                    if (refreshSettingsEnbaled) {
                        dashboardOptions.enableAutoRefresh = true;
                        dashboardOptions.autoRefreshSettings = {
                            intervalSettings: {
                                mode: 'Hourly',
                                hourlySchedule: {
                                    hours: typeof ((_251 = this.embedOptions.autoRefreshSettings.hourlySchedule) === null || _251 === void 0 ? void 0 : _251.hours) === 'number' ? (_252 = this.embedOptions.autoRefreshSettings.hourlySchedule) === null || _252 === void 0 ? void 0 : _252.hours : (_255 = (_254 = (_253 = this.embedOptions.settings.viewer) === null || _253 === void 0 ? void 0 : _253.autoRefresh) === null || _254 === void 0 ? void 0 : _254.hourlySchedule) === null || _255 === void 0 ? void 0 : _255.hours,
                                    minutes: typeof ((_256 = this.embedOptions.autoRefreshSettings.hourlySchedule) === null || _256 === void 0 ? void 0 : _256.minutes) === 'number' ? (_257 = this.embedOptions.autoRefreshSettings.hourlySchedule) === null || _257 === void 0 ? void 0 : _257.minutes : (_260 = (_259 = (_258 = this.embedOptions.settings.viewer) === null || _258 === void 0 ? void 0 : _258.autoRefresh) === null || _259 === void 0 ? void 0 : _259.hourlySchedule) === null || _260 === void 0 ? void 0 : _260.minutes,
                                    seconds: typeof ((_261 = this.embedOptions.autoRefreshSettings.hourlySchedule) === null || _261 === void 0 ? void 0 : _261.seconds) === 'number' ? (_262 = this.embedOptions.autoRefreshSettings.hourlySchedule) === null || _262 === void 0 ? void 0 : _262.seconds : (_265 = (_264 = (_263 = this.embedOptions.settings.viewer) === null || _263 === void 0 ? void 0 : _263.autoRefresh) === null || _264 === void 0 ? void 0 : _264.hourlySchedule) === null || _265 === void 0 ? void 0 : _265.seconds
                                }
                            }
                        };
                    }
                    if (this.embedOptions.mode == BoldBI.Mode.AIAssistant) {
                        dashboardOptions.isUnifiedAI = true;
                        dashboardOptions.dataSourceId = this.embedOptions.dataSourceId;
                        dashboardOptions.dashboardApiUrl = this.dashboardServerApiUrl;
                    }
                    if (!this.loadMultipleWidget && ((((_266 = this.embedOptions.embedAiAssistant) === null || _266 === void 0 ? void 0 : _266.enabled) || ((_268 = (_267 = this.embedOptions.settings) === null || _267 === void 0 ? void 0 : _267.aiAssistant) === null || _268 === void 0 ? void 0 : _268.enabled))) || this.embedOptions.mode == BoldBI.Mode.AIAssistant) {
                        dashboardOptions.embedAiAssistant = {
                            enableAiAssistant: true,
                            aiAssistantPosition: !this._isEmptyOrSpaces((_270 = (_269 = this.embedOptions) === null || _269 === void 0 ? void 0 : _269.embedAiAssistant) === null || _270 === void 0 ? void 0 : _270.position) ? this.embedOptions.embedAiAssistant.position : !this._isEmptyOrSpaces((_273 = (_272 = (_271 = this.embedOptions) === null || _271 === void 0 ? void 0 : _271.settings) === null || _272 === void 0 ? void 0 : _272.aiAssistant) === null || _273 === void 0 ? void 0 : _273.position) ? this.embedOptions.settings.aiAssistant.position : 'bottom',
                            hideAIDataUsage: typeof ((_274 = this.embedOptions.embedAiAssistant) === null || _274 === void 0 ? void 0 : _274.hideAiDataUsage) === 'boolean' ? (_275 = this.embedOptions.embedAiAssistant) === null || _275 === void 0 ? void 0 : _275.hideAiDataUsage : typeof ((_277 = (_276 = this.embedOptions.settings) === null || _276 === void 0 ? void 0 : _276.aiAssistant) === null || _277 === void 0 ? void 0 : _277.hideUsageAnalytics) === 'boolean' ? (_279 = (_278 = this.embedOptions.settings) === null || _278 === void 0 ? void 0 : _278.aiAssistant) === null || _279 === void 0 ? void 0 : _279.hideUsageAnalytics : (_283 = (_282 = (_281 = (_280 = this.embedOptions.settings) === null || _280 === void 0 ? void 0 : _280.aiAssistant) === null || _281 === void 0 ? void 0 : _281.hideIcons) === null || _282 === void 0 ? void 0 : _282.usageAnalytics) !== null && _283 !== void 0 ? _283 : false,
                            hideAIChatHelp: typeof ((_285 = (_284 = this.embedOptions.embedAiAssistant) === null || _284 === void 0 ? void 0 : _284.hideIcons) === null || _285 === void 0 ? void 0 : _285.helpLink) === 'boolean' ? (_287 = (_286 = this.embedOptions.embedAiAssistant) === null || _286 === void 0 ? void 0 : _286.hideIcons) === null || _287 === void 0 ? void 0 : _287.helpLink : (_290 = (_289 = (_288 = this.embedOptions.settings) === null || _288 === void 0 ? void 0 : _288.aiAssistant) === null || _289 === void 0 ? void 0 : _289.hideChatHelp) !== null && _290 !== void 0 ? _290 : false,
                            enableChatHistory: typeof ((_293 = (_292 = (_291 = this.embedOptions.settings) === null || _291 === void 0 ? void 0 : _291.aiAssistant) === null || _292 === void 0 ? void 0 : _292.hideIcons) === null || _293 === void 0 ? void 0 : _293.history) === 'boolean' ? !(this.embedOptions.settings.aiAssistant.hideIcons.history) : true,
                            enableNewSession: typeof ((_296 = (_295 = (_294 = this.embedOptions.settings) === null || _294 === void 0 ? void 0 : _294.aiAssistant) === null || _295 === void 0 ? void 0 : _295.hideIcons) === null || _296 === void 0 ? void 0 : _296.newSession) === 'boolean' ? !(this.embedOptions.settings.aiAssistant.hideIcons.newSession) : true,
                            showBetaTag: typeof ((_298 = (_297 = this.embedOptions.settings) === null || _297 === void 0 ? void 0 : _297.aiAssistant) === null || _298 === void 0 ? void 0 : _298.hideBetaTag) === 'boolean' ? !(this.embedOptions.settings.aiAssistant.hideBetaTag) : true,
                            headerTextColorHex: !this._isEmptyOrSpaces((_300 = (_299 = this.embedOptions.settings) === null || _299 === void 0 ? void 0 : _299.aiAssistant) === null || _300 === void 0 ? void 0 : _300.headerTextColor) ? this.embedOptions.settings.aiAssistant.headerTextColor : '',
                            showChatLogo: typeof ((_302 = (_301 = this.embedOptions.settings) === null || _301 === void 0 ? void 0 : _301.aiAssistant) === null || _302 === void 0 ? void 0 : _302.hideLogo) === 'boolean' ? !(this.embedOptions.settings.aiAssistant.hideLogo) : true,
                            showWelcomeMessage: typeof ((_304 = (_303 = this.embedOptions.settings) === null || _303 === void 0 ? void 0 : _303.aiAssistant) === null || _304 === void 0 ? void 0 : _304.hideWelcomeNote) === 'boolean' ? !(this.embedOptions.settings.aiAssistant.hideWelcomeNote) : true,
                            showDashboardCategory: typeof ((_306 = (_305 = this.embedOptions.settings) === null || _305 === void 0 ? void 0 : _305.aiAssistant) === null || _306 === void 0 ? void 0 : _306.hideDashboardTag) === 'boolean' ? !(this.embedOptions.settings.aiAssistant.hideDashboardTag) : true,
                            showDatasourceCategory: typeof ((_308 = (_307 = this.embedOptions.settings) === null || _307 === void 0 ? void 0 : _307.aiAssistant) === null || _308 === void 0 ? void 0 : _308.hideDatasourceTag) === 'boolean' ? !(this.embedOptions.settings.aiAssistant.hideDatasourceTag) : true,
                            dashboardId: Array.isArray((_310 = (_309 = this.embedOptions.settings) === null || _309 === void 0 ? void 0 : _309.aiAssistant) === null || _310 === void 0 ? void 0 : _310.dashboards) && ((_312 = (_311 = this.embedOptions.settings) === null || _311 === void 0 ? void 0 : _311.aiAssistant) === null || _312 === void 0 ? void 0 : _312.dashboards.length) > 0 ? this.embedOptions.settings.aiAssistant.dashboards : [],
                            datasourceId: Array.isArray((_314 = (_313 = this.embedOptions.settings) === null || _313 === void 0 ? void 0 : _313.aiAssistant) === null || _314 === void 0 ? void 0 : _314.dataSources) && ((_316 = (_315 = this.embedOptions.settings) === null || _315 === void 0 ? void 0 : _315.aiAssistant) === null || _316 === void 0 ? void 0 : _316.dataSources.length) > 0 ? this.embedOptions.settings.aiAssistant.dataSources : [],
                            suggestionCount: typeof ((_318 = (_317 = this.embedOptions.settings) === null || _317 === void 0 ? void 0 : _317.aiAssistant) === null || _318 === void 0 ? void 0 : _318.queryDisplayLimit) === 'number' ? this.embedOptions.settings.aiAssistant.queryDisplayLimit : 6,
                            customizedAITitle: !this._isEmptyOrSpaces(this.embedOptions.embedAiAssistant.name) ? this.embedOptions.embedAiAssistant.name : (_321 = (_320 = (_319 = this.embedOptions.settings) === null || _319 === void 0 ? void 0 : _319.aiAssistant) === null || _320 === void 0 ? void 0 : _320.name) !== null && _321 !== void 0 ? _321 : '',
                            customizedUserName: (_324 = (_323 = (_322 = this.embedOptions.settings) === null || _322 === void 0 ? void 0 : _322.aiAssistant) === null || _323 === void 0 ? void 0 : _323.userName) !== null && _324 !== void 0 ? _324 : '',
                            customDashboardSummaryIntroText: (_327 = (_326 = (_325 = this.embedOptions.settings) === null || _325 === void 0 ? void 0 : _325.aiAssistant) === null || _326 === void 0 ? void 0 : _326.aiSummaryIntroMessage) !== null && _327 !== void 0 ? _327 : '',
                            aiAssistantCustomPrompt: {
                                welcomeMessage: (_330 = (_329 = (_328 = this.embedOptions.settings) === null || _328 === void 0 ? void 0 : _328.aiAssistant) === null || _329 === void 0 ? void 0 : _329.welcomeMessage) !== null && _330 !== void 0 ? _330 : '',
                                exploreMessage: (_333 = (_332 = (_331 = this.embedOptions.settings) === null || _331 === void 0 ? void 0 : _331.aiAssistant) === null || _332 === void 0 ? void 0 : _332.exploreMessage) !== null && _333 !== void 0 ? _333 : '',
                            },
                            dashboardAiAssistantCustomPrompt: {
                                welcomeMessage: (_336 = (_335 = (_334 = this.embedOptions.settings) === null || _334 === void 0 ? void 0 : _334.aiAssistant) === null || _335 === void 0 ? void 0 : _335.welcomeMessage) !== null && _336 !== void 0 ? _336 : '',
                                exploreMessage: (_339 = (_338 = (_337 = this.embedOptions.settings) === null || _337 === void 0 ? void 0 : _337.aiAssistant) === null || _338 === void 0 ? void 0 : _338.exploreMessage) !== null && _339 !== void 0 ? _339 : '',
                                widgetSuggestions: {
                                    title: (_343 = (_342 = (_341 = (_340 = this.embedOptions.settings) === null || _340 === void 0 ? void 0 : _340.aiAssistant) === null || _341 === void 0 ? void 0 : _341.widgetSuggestions) === null || _342 === void 0 ? void 0 : _342.title) !== null && _343 !== void 0 ? _343 : '',
                                    suggestionPrompt: (_347 = (_346 = (_345 = (_344 = this.embedOptions.settings) === null || _344 === void 0 ? void 0 : _344.aiAssistant) === null || _345 === void 0 ? void 0 : _345.widgetSuggestions) === null || _346 === void 0 ? void 0 : _346.prompt) !== null && _347 !== void 0 ? _347 : ''
                                },
                                dashboardSuggestions: {
                                    title: (_351 = (_350 = (_349 = (_348 = this.embedOptions.settings) === null || _348 === void 0 ? void 0 : _348.aiAssistant) === null || _349 === void 0 ? void 0 : _349.dashboardSuggestions) === null || _350 === void 0 ? void 0 : _350.title) !== null && _351 !== void 0 ? _351 : '',
                                    suggestionPrompt: (_355 = (_354 = (_353 = (_352 = this.embedOptions.settings) === null || _352 === void 0 ? void 0 : _352.aiAssistant) === null || _353 === void 0 ? void 0 : _353.dashboardSuggestions) === null || _354 === void 0 ? void 0 : _354.prompt) !== null && _355 !== void 0 ? _355 : ''
                                }
                            }
                        };
                        if (this.embedOptions.mode == BoldBI.Mode.AIAssistant) {
                            dashboardOptions.customBrandSettings = Object.assign(Object.assign({}, dashboardOptions.customBrandSettings), { hideHelpLink: typeof ((_358 = (_357 = (_356 = this.embedOptions.settings) === null || _356 === void 0 ? void 0 : _356.aiAssistant) === null || _357 === void 0 ? void 0 : _357.hideIcons) === null || _358 === void 0 ? void 0 : _358.helpLink) === 'boolean' ? (_360 = (_359 = this.embedOptions.settings) === null || _359 === void 0 ? void 0 : _359.aiAssistant.hideIcons) === null || _360 === void 0 ? void 0 : _360.helpLink : false });
                        }
                    }
                    const aiEmbedFilters = this._getAiEmbedFilters();
                    if (aiEmbedFilters && dashboardOptions.embedAiAssistant) {
                        dashboardOptions.embedAiAssistant.dataSourceFilters = aiEmbedFilters.dataSourceFilters;
                        dashboardOptions.embedAiAssistant.dashboardParameters = aiEmbedFilters.dashboardParameters;
                    }
                    dashboardOptions.isAiSummariesEnabledGlobally = typeof ((_362 = (_361 = this.embedOptions.embedAiAssistant) === null || _361 === void 0 ? void 0 : _361.summary) === null || _362 === void 0 ? void 0 : _362.enabled) === 'boolean' ? (_364 = (_363 = this.embedOptions.embedAiAssistant) === null || _363 === void 0 ? void 0 : _363.summary) === null || _364 === void 0 ? void 0 : _364.enabled : (_368 = (_367 = (_366 = (_365 = this.embedOptions.settings) === null || _365 === void 0 ? void 0 : _365.aiAssistant) === null || _366 === void 0 ? void 0 : _366.summary) === null || _367 === void 0 ? void 0 : _367.enabled) !== null && _368 !== void 0 ? _368 : false;
                    if (dashboardOptions.isAiSummariesEnabledGlobally) {
                        dashboardOptions.embedAiAssistant = dashboardOptions.embedAiAssistant || {};
                        dashboardOptions.embedAiAssistant.summarization = dashboardOptions.embedAiAssistant.summarization || {};
                        dashboardOptions.embedAiAssistant.summarization.enableWidgetSummary = typeof ((_370 = (_369 = this.embedOptions.embedAiAssistant) === null || _369 === void 0 ? void 0 : _369.summary) === null || _370 === void 0 ? void 0 : _370.includeWidgetSummary) === 'boolean' ? (_372 = (_371 = this.embedOptions.embedAiAssistant) === null || _371 === void 0 ? void 0 : _371.summary) === null || _372 === void 0 ? void 0 : _372.includeWidgetSummary : (_375 = (_374 = (_373 = this.embedOptions.settings.aiAssistant) === null || _373 === void 0 ? void 0 : _373.summary) === null || _374 === void 0 ? void 0 : _374.widget) !== null && _375 !== void 0 ? _375 : false;
                        dashboardOptions.embedAiAssistant.summarization.enableDashboardSummary = typeof ((_377 = (_376 = this.embedOptions.embedAiAssistant) === null || _376 === void 0 ? void 0 : _376.summary) === null || _377 === void 0 ? void 0 : _377.includeDashboardSummary) === 'boolean' ? (_379 = (_378 = this.embedOptions.embedAiAssistant) === null || _378 === void 0 ? void 0 : _378.summary) === null || _379 === void 0 ? void 0 : _379.includeDashboardSummary : (_383 = (_382 = (_381 = (_380 = this.embedOptions.settings) === null || _380 === void 0 ? void 0 : _380.aiAssistant) === null || _381 === void 0 ? void 0 : _381.summary) === null || _382 === void 0 ? void 0 : _382.dashboard) !== null && _383 !== void 0 ? _383 : false;
                    }
                    // Common AI option: override the server value only when the embedder passes it explicitly
                    if (typeof ((_385 = (_384 = this.embedOptions.settings) === null || _384 === void 0 ? void 0 : _384.aiAssistant) === null || _385 === void 0 ? void 0 : _385.multiModelSelection) === 'boolean') {
                        dashboardOptions.isMultiModelSelectionEnabled = this.embedOptions.settings.aiAssistant.multiModelSelection;
                    }
                    if (that.embedOptions.mode == BoldBI.Mode.AIAssistant) {
                        if (typeof window.BoldBIAI !== 'undefined' && window.BoldBIAI.UnifiedAIAgent) {
                            try {
                                let embedContainer = window.bbEmbed.call(that, '#' + embedContainerId);
                                const aiAgentInstance = new window.BoldBIAI.UnifiedAIAgent(embedContainer, dashboardOptions);
                                console.log("AI Assitant initialized successfully.");
                            }
                            catch (error) {
                                console.error("Error initializing AI Assitant Agent:", error);
                                // Handle AI agent initialization error if necessary
                            }
                        }
                        else {
                            throw new Error(embeddingLocalization_1.errorMessages['AIAgentInitializationFailed']);
                        }
                    }
                    this._bindPublicEarlyFeedback(dashboardOptions);
                    this._bindEarlyFeedbackVersion(dashboardOptions);
                    if (that.embedOptions.mode != BoldBI.Mode.AIAssistant && window.bbEmbed instanceof Function) {
                        let embedContainer = window.bbEmbed.call(that, '#' + (that.pinboardIds.length > 0 ? (embedContainerId + '_embeddedbi') : that.childContainer.id));
                        let embedChildId;
                        if (embedContainer.length === 0) {
                            embedContainer = window.bbEmbed.call(that, '#' + embedContainerId + '_embeddedbi');
                            embedChildId = embedContainerId + '_embeddedbi';
                        }
                        if (window.BoldBIDashboardDesigner instanceof Function) {
                            const existingDashboardInstance = this._getDashboardInstance(embedChildId);
                            if (existingDashboardInstance != undefined) {
                                existingDashboardInstance.model = Object.assign(existingDashboardInstance.model, dashboardOptions);
                                existingDashboardInstance.redrawDashboard();
                            }
                            else {
                                window.BoldBIDashboardDesigner.call(that, embedContainer, dashboardOptions);
                            }
                        }
                        else {
                            this._throwError(embeddingLocalization_1.errorMessages['ErrorInBoldBIDesigner']);
                        }
                        if (this.isMultipleWidgetMode == true) {
                            const widgetList = typeof embedResponse.WidgetList === 'string' ? JSON.parse(embedResponse.WidgetList) : embedResponse.WidgetList;
                            let index = -1;
                            Object.keys(widgetList).forEach((key) => {
                                index++;
                                if (widgetList[String(key)] == '') {
                                    const error = embeddingLocalization_1.errorMessages['InvalidWidgetName'];
                                    delete widgetList[String(key)];
                                    const containerId = this.embedOptions.widgetList[Number(index)].containerId;
                                    this.errorOnContainer(error, containerId);
                                    this.embedOptions.widgetList.splice(index, 1);
                                    index--;
                                }
                            });
                            if (this.embedOptions.widgetList.length == 0) {
                                if (!this._isNullOrUndefined(this.embedOptions.events.onError) && this.embedOptions.events.onError != '') {
                                    const errormessage = new Error(embeddingLocalization_1.errorMessages['InvalidAllWidgetNames']);
                                    this.onErrorClient(errormessage);
                                }
                                else {
                                    throw new Error(embeddingLocalization_1.errorMessages['InvalidAllWidgetNames']);
                                }
                            }
                            embedResponse.WidgetList = JSON.stringify(widgetList);
                        }
                    }
                    else if (this.embedOptions.mode != BoldBI.Mode.AIAssistant) {
                        throw new Error(embeddingLocalization_1.errorMessages['bbEmbedNotDefined']);
                    }
                    if (this.embedOptions.widgetList == '') {
                        this._removeBlueLoaderUnlessEarlyFeedbackPending(embedContainerId);
                    }
                    if (this.isMultiTab && !this.embedOptions.token && !this.embedOptions.isPublicDashboard && !this.embedOptions.embedToken && embedResponse.ItemDetail.ItemViews) {
                        const dashboardFilterSettings = (_386 = this.embedOptions.dashboardSettings) === null || _386 === void 0 ? void 0 : _386.filterOverviewSettings;
                        const viewerFilterOverview = (_388 = (_387 = this.embedOptions.settings) === null || _387 === void 0 ? void 0 : _387.viewer) === null || _388 === void 0 ? void 0 : _388.filterOverview;
                        if (dashboardFilterSettings) {
                            dashboardFilterSettings.viewId = null;
                            dashboardFilterSettings.viewName = null;
                        }
                        if (viewerFilterOverview) {
                            viewerFilterOverview.viewId = null;
                            viewerFilterOverview.viewName = null;
                        }
                        this.embedOptions.filterParameters = null;
                    }
                }
            }
        });
        this._changeLayoutSuccess = this.Invoke(function (result) {
            if (result.Status && this.homepageItemId != '' && this.isVirtualHomepage) {
                this.afterVirtualHomepageSave(this.homepageItemId);
            }
            else if (!result.Status) {
                throw new Error(embeddingLocalization_1.errorMessages['LayoutFailure'] + result.Message);
            }
        });
        this._createPinboardDom = this.Invoke(function (itemDetail) {
            const that = this;
            bbEmbed('#widget-container').attr('data-homepage-id', itemDetail.Id).attr('data-current-layout', itemDetail.ColumnInfo.Layout).attr('data-item-type', itemDetail.ItemType).attr('data-virtual-homepage', itemDetail.IsVirtualHomepage);
            if (itemDetail.ItemType.toLowerCase() == 'widget') {
                const column = itemDetail.ColumnInfo.Column;
                bbEmbed.each(column, function (i) {
                    bbEmbed('#widget-container').append('<ul id=column-' + (i + 1) + ' class="widget-list" data-column-id=' + (i + 1) + '></ul>');
                    if (column[`${i}`].Item.length > 0) {
                        bbEmbed.each(column[`${i}`].Item, function (j) {
                            var _a, _b, _c, _d, _e;
                            const item = column[`${i}`].Item[`${j}`].Id == null ? '/bi/' + that.siteIdentifier + '/widgets/widgets' : '/bi/' + that.siteIdentifier + '/dashboards';
                            const itemName = column[`${i}`].Item[`${j}`].Name;
                            const widgetType = column[`${i}`].Item[`${j}`].WidgetType;
                            let height = 0;
                            if (widgetType != null && (widgetType.includes('Card') || widgetType.includes('Image'))) {
                                height = 250;
                            }
                            else {
                                height = 400;
                            }
                            const queryString = column[`${i}`].Item[`${j}`].QueryString != null ? column[`${i}`].Item[`${j}`].QueryString : '';
                            const href = column[`${i}`].Item[`${j}`].TabId == null ? (item + '/' + column[`${i}`].Item[`${j}`].ItemId + '/' + (column[`${i}`].Item[`${j}`].Id != null ? (column[`${i}`].Item[`${j}`].CategoryName + '/') : '') + column[`${i}`].Item[`${j}`].ItemName + (queryString != '' ? '?' + queryString : queryString)) : (item + '/' + column[`${i}`].Item[`${j}`].ItemId + '/' + (column[`${i}`].Item[`${j}`].Id != null ? (column[`${i}`].Item[`${j}`].CategoryName + '/') : '') + column[`${i}`].Item[`${j}`].ItemName + '?tab=' + column[`${i}`].Item[`${j}`].TabId + (queryString != '' ? '&' + queryString : queryString));
                            const styleAttr = j != 0 ? 'style="width:100%;height:100%;"' : '';
                            if (column[`${i}`].Item[`${j}`].ItemExtension.toLowerCase() != '.sydj') {
                                bbEmbed('#column-' + (i + 1)).append('<li class="list-item" ' + styleAttr + '><div class="widget" id=widget_' + (i + 1) + '_' + (j + 1) + ' data-dashboardurl="' + href + '" style="height:100%;width:100%;"></div></li>');
                            }
                            else {
                                const unpinWidget = typeof ((_a = that.embedOptions.pinboardSettings) === null || _a === void 0 ? void 0 : _a.enableUnpinWidget) === 'boolean' ? (_b = that.embedOptions.pinboardSettings) === null || _b === void 0 ? void 0 : _b.enableUnpinWidget : (_e = (_d = (_c = that.embedOptions.settings) === null || _c === void 0 ? void 0 : _c.pinboard) === null || _d === void 0 ? void 0 : _d.unpinWidget) !== null && _e !== void 0 ? _e : true;
                                const deleteIconDiv = unpinWidget ? '<div id="widget-icons"><i class="items unpin-widget su su-delete" data-bs-toggle="tooltip" data-original-title="Unpin Widget"  style="color: black;" /></div>' : '';
                                bbEmbed('#column-' + (i + 1)).append('<li class="list-item" ' + styleAttr + '><div class="widget" id=widget_' + (i + 1) + '_' + (j + 1) + ' data-dashboardurl="' + href + '" style="height: ' + height + 'px;width:100%;background:#fff;"><div class="widget-sortable" style="width:100%;float:left;display:block;height:0px"><div style="height:100%;width:100%;cursor:move;"><div id="item-name">' + itemName + '</div>' + deleteIconDiv + '</div></div></div></li>');
                            }
                        });
                    }
                    else {
                        bbEmbed('#column-' + (i + 1)).append('<li class="empty click-container"><div class="empty-content empty-homepage"><span class="drag-widget" style="font-family:var(--font-family)">Drag your widgets here to customize layout</span></div></li>');
                    }
                });
                const listItems = bbEmbed('li.list-item a');
                for (let t = 0; t < listItems.length; t++) {
                    bbEmbed('li.list-item a').eq(t).attr('href', bbEmbed('li.list-item a').eq(t).attr('data-url'));
                }
            }
            else if (itemDetail.ItemType.toLowerCase() == 'dashboard') {
                bbEmbed('#add-item, #layout-container, #divider').hide();
                bbEmbed('#widget-container').append('<ul id="column-1" class="dashboard-column col-lg-12 col-md-12 col-sm-12 col-12" data-column-id="1"><li class="dashboard-list"><div class="dashboard" id="dashboard_1_1" style="height:100%;width:100%"></div></li></ul>');
            }
        });
        this._dragAndDropSuccess = this.Invoke(function (result) {
            if (!result.Status) {
                throw new Error(embeddingLocalization_1.errorMessages['DragAndDropError'] + result.Message);
            }
        });
        this._renderMultiTabDashboard = this.Invoke(function (embedResponse) {
            this.isMultiTab = true;
            const that = this;
            const embedContainer = bbEmbed('#' + that.embedOptions.embedContainerId);
            embedContainer.html('');
            if (typeof ejdashboard !== 'undefined' && ejdashboard.base && typeof ejdashboard.base.registerLicense === 'function') {
                ejdashboard.base.registerLicense('Ngo9BigBOggjGyl/Vkd+XU9FfV5AQmBIYVp/TGpJfl96cVxMZVVBJAtUQF1hTH9Td0BiXH9ecnVWTmFfWkd3');
            }
            const parentContainerName = that.embedOptions.embedContainerId + '_parent_multi_tab_dashboard';
            const multitabParentContainer = bbEmbed('<div id="' + parentContainerName + '" class="bi-dashboard parent-multitab-dbrd" style="height: 100% !important"></div>');
            embedContainer.append(multitabParentContainer);
            const containerName = that.embedOptions.embedContainerId + '_multi_tab_dashboard';
            const multiTabContainer = bbEmbed('<div id="' + containerName + '" class="multitab-dbrd" style="height: 100% !important"></div>');
            multitabParentContainer.append(multiTabContainer);
            const tabHeader = bbEmbed('<div class="e-tab-header"></div>');
            const tabContent = bbEmbed('<div class="e-content"></div>');
            bbEmbed.map(embedResponse, function (value) {
                let dashboardItemDetail = {};
                if (that.embedOptions.token || that.embedOptions.embedToken) {
                    dashboardItemDetail.Id = value.DashboardId;
                    dashboardItemDetail.Name = value.DashboardName;
                    dashboardItemDetail.TabName = value.TabName || value.DashboardName;
                }
                else {
                    dashboardItemDetail = JSON.parse(value.ItemDetail);
                    dashboardItemDetail.TabName = value.TabName || dashboardItemDetail.Name;
                }
                that.parentDbrdId = that.authToken ? that.embedOptions.dashboardId : value.parentId;
                const dashboardId = dashboardItemDetail.Id.replaceAll('-', '');
                that.dashboardDetails[`${dashboardId}`] = value;
                if (!that._isNullOrUndefined(that.embedOptions.dashboardSettings.dashboardName) && typeof that.embedOptions.dashboardSettings.dashboardName != 'string') {
                    bbEmbed.map(that.embedOptions.dashboardSettings.dashboardName, function (val) {
                        dashboardItemDetail.Name = (dashboardId == val.dashboardId.replaceAll('-', '')) ? that._isEmptyOrSpaces(val.displayName) ? dashboardItemDetail.Name : val.displayName : dashboardItemDetail.Name;
                    });
                }
                tabHeader.append(bbEmbed('<div style="display: inline-block; white-space: nowrap; overflow: visible; text-overflow: clip;">' + dashboardItemDetail.TabName + '</div>'));
                const multitabDbrdEle = bbEmbed('<div style="height:100%;width:100%;overflow: hidden !important;" id="multi_' + dashboardId + '"></div>');
                tabContent.append(bbEmbed('<div></div>').append(multitabDbrdEle.append('<div id="multi_' + dashboardId + '_embeddedbi" class="bbembed-multitab-dbrd"></div>')));
            });
            multiTabContainer.append(tabHeader).append(tabContent);
            tabInstance = new ejdashboard.navigations.Tab({
                enableAnimation: false,
                selected: bbEmbed.proxy(this._tabSelected, this)
            });
            tabInstance.appendTo('#' + containerName);
            bbEmbed('.multitab-dbrd .e-tab-header .e-toolbar-item .e-tab-text').css({ 'display': 'inline-block', 'width': 'auto', 'max-width': 'none', 'white-space': 'nowrap', 'overflow': 'visible', 'text-overflow': 'clip', 'color': '#000', 'font-family': 'var(--font-family)', 'text-transform': 'none' });
            bbEmbed('.multitab-dbrd .e-tab-header .e-toolbar-item').css({ 'flex': '0 0 auto', 'min-width': 'fit-content', 'max-width': 'none' });
            bbEmbed('<style type="text/css"> .embed-multi-tab-indicator{ background: var(--primary-branding-color) !important; border-radius: 4px; display: block !important; height: 5px !important;}</style>').appendTo('head');
            bbEmbed('.e-control.e-tab .e-tab-header .e-indicator').addClass('embed-multi-tab-indicator');
            bbEmbed.map(bbEmbed('.multitab-dbrd .e-tab-header .e-toolbar-item .e-tab-text'), function (value, index) {
                bbEmbed(value).attr('title', bbEmbed(value).text());
                bbEmbed(bbEmbed('.e-content').find('#e-content-multi_tab_dashboard_' + index).children()).css({ 'height': '100%', 'width': '100%', 'overflow': 'hidden', 'display': 'block', 'position': 'absolute', 'left': bbEmbed('.e-content.e-lib.e-touch').width() * index });
            });
            bbEmbed('.multitab-dbrd .e-content').attr('style', 'height: 100% !important');
            bbEmbed.map(bbEmbed('.multitab-dbrd .e-content').children(), function (value) {
                bbEmbed(value).css({ 'height': '100%' });
            });
            bbEmbed(embedContainer).css({ 'overflow-x': 'hidden', 'overflow-y': 'hidden', 'width': that.embedOptions.width });
            bbEmbed('#' + containerName).css({ 'width': bbEmbed('.e-content.e-lib.e-touch').width(), 'height': this.embedOptions.height });
            bbEmbed('.e-tab-header')[0].ej2_instances[0].refreshOverflow();
            tabInstance.resizeContext();
            bbEmbed.map(embedResponse, function (value, index) {
                if (index == 0) {
                    const response = {
                        Apistatus: true,
                        Data: value,
                        Status: true
                    };
                    that._renderDashboard(response);
                }
            });
        });
        this._getAuthorizationToken = this.Invoke(function (dashboardId) {
            const that = this;
            const embedDbrdId = dashboardId ? dashboardId : this.embedOptions.dashboardId;
            const request = this._authorizationRequest(dashboardId);
            const embedQueryString = request.query;
            const data = request.data;
            if (this.embedOptions.authorizationServer.url != '') {
                // The first load may already have requested this URL (_startEarlyAuthorization): reuse that one response.
                if (!this._useEarlyAuthorization(embedDbrdId)) {
                    this._xhrRequestHelper('POST', this.embedOptions.authorizationServer.url, data, this.embedOptions.authorizationServer.headers, this._renderDashboard);
                }
            }
            else if (!(this._isNullOrUndefined(this.embedOptions.authorizationServer.data)) && this.embedOptions.authorizationServer.data != '' && this.embedOptions.authorizationServer.url == '') {
                this._renderDashboard(this.embedOptions.authorizationServer.data);
            }
            else if (this.embedOptions.enableDomainMasking) {
                this._renderDashboard(this.embedOptions.authorizationServer.data);
            }
            else if ((this.embedOptions.authorizationServer.url == '' || this.embedOptions.authorizationServer.data == '') && this.embedOptions.mode == BoldBI.Mode.View && this._isEmptyOrSpaces(this.embedOptions.pinboardName) && (this.embedOptions.dashboardId || this.embedOptions.dashboardPath || this.embedOptions.dashboardIds || this.embedOptions.dashboardPaths)) {
                bbEmbed.ajax({
                    async: true,
                    type: 'POST',
                    url: this.dashboardServerApiUrl + this.embedAuthorizeEndPoint,
                    data: JSON.stringify(embedQueryString),
                    contentType: 'application/json',
                    success: bbEmbed.proxy(that._renderDashboard, that)
                });
            }
            else {
                throw new Error(embeddingLocalization_1.errorMessages['AuthorizationServerMissing']);
            }
            this.pinBoardRendered = true;
        });
        this._validateOptions = this.Invoke(function (options) {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5;
            const initialOptions = options;
            this.embedOptions = Object.assign(Object.assign({}, this.embedOptions), { embedContainer: options.embedContainerId, hideErrorMessage: options.hideErrorMessage, widgetSettings: Object.assign({}, initialOptions.widgetSettings), exportSettings: Object.assign({}, initialOptions.exportSettings), pinboardSettings: Object.assign({}, initialOptions.pinboardtSettings), autoRefreshSettings: Object.assign({}, initialOptions.autoRefreshSettings), designCanvasSettings: Object.assign({}, initialOptions.designCanvasSettings), dashboardSettings: Object.assign({}, initialOptions.dashboardSettings), embedAiAssistant: Object.assign({}, initialOptions.embedAiAssistant), customBrandSettings: Object.assign({}, initialOptions.customBrandSettings), toolbarSettings: Object.assign({}, initialOptions.toolbarSettings), languageSettings: Object.assign({}, initialOptions.languageSettings), localeSettings: Object.assign({}, initialOptions.localeSettings), dynamicConnection: Object.assign({}, initialOptions.dynamicConnection), settings: Object.assign({}, initialOptions.settings) });
            const viewerSettings = (_a = initialOptions.settings) === null || _a === void 0 ? void 0 : _a.viewer;
            this.editIgnore = (_d = (_c = (_b = initialOptions.dashboardSettings) === null || _b === void 0 ? void 0 : _b.edit) !== null && _c !== void 0 ? _c : viewerSettings === null || viewerSettings === void 0 ? void 0 : viewerSettings.edit) !== null && _d !== void 0 ? _d : (options === null || options === void 0 ? void 0 : options.mode) === BoldBI.Mode.Design;
            this.bingMapRequired = typeof initialOptions.isBingMapRequired === 'boolean' ? initialOptions.isBingMapRequired : (_f = (_e = initialOptions.settings) === null || _e === void 0 ? void 0 : _e.bingMapRequired) !== null && _f !== void 0 ? _f : false;
            this.restrictMobileView = typeof initialOptions.restrictMobileView === 'boolean' ? initialOptions.restrictMobileView : (_h = (_g = initialOptions.settings) === null || _g === void 0 ? void 0 : _g.restrictMobileView) !== null && _h !== void 0 ? _h : false;
            this.disableAutoRecover = typeof initialOptions.disableAutoRecover === 'boolean' ? initialOptions.disableAutoRecover : (_k = (_j = initialOptions.settings) === null || _j === void 0 ? void 0 : _j.disableAutoRecover) !== null && _k !== void 0 ? _k : false;
            this.useIframeForStrictCsp = typeof initialOptions.useIframeForStrictCsp === 'boolean' ? initialOptions.useIframeForStrictCsp : (_m = (_l = initialOptions.settings) === null || _l === void 0 ? void 0 : _l.useIframeForStrictCsp) !== null && _m !== void 0 ? _m : false;
            this._validateEmbedUsername(options);
            this._validateAnonymousToken(options);
            const dashboardSettings = this.embedOptions.dashboardSettings;
            const widgetSettings = this.embedOptions.widgetSettings;
            const exportSettings = this.embedOptions.exportSettings;
            const settings = this.embedOptions.settings;
            this.dashboardWidgetExports.dashboard = {
                showExport: typeof (dashboardSettings === null || dashboardSettings === void 0 ? void 0 : dashboardSettings.showExport) === 'boolean' ? dashboardSettings.showExport : (_p = (_o = settings === null || settings === void 0 ? void 0 : settings.viewer) === null || _o === void 0 ? void 0 : _o.export) !== null && _p !== void 0 ? _p : true,
                showMoreOption: typeof (dashboardSettings === null || dashboardSettings === void 0 ? void 0 : dashboardSettings.showMoreOption) === 'boolean' ? dashboardSettings.showMoreOption : (_r = (_q = settings === null || settings === void 0 ? void 0 : settings.viewer) === null || _q === void 0 ? void 0 : _q.moreOption) !== null && _r !== void 0 ? _r : true,
                showMetrics: typeof (dashboardSettings === null || dashboardSettings === void 0 ? void 0 : dashboardSettings.showMetrics) === 'boolean' ? dashboardSettings.showMetrics : (_t = (_s = settings === null || settings === void 0 ? void 0 : settings.viewer) === null || _s === void 0 ? void 0 : _s.metrics) !== null && _t !== void 0 ? _t : true
            };
            this.dashboardWidgetExports.widget = {
                showExport: typeof (widgetSettings === null || widgetSettings === void 0 ? void 0 : widgetSettings.showExport) === 'boolean' ? widgetSettings.showExport : (_v = (_u = settings === null || settings === void 0 ? void 0 : settings.widget) === null || _u === void 0 ? void 0 : _u.export) !== null && _v !== void 0 ? _v : true,
                showMoreOption: typeof (widgetSettings === null || widgetSettings === void 0 ? void 0 : widgetSettings.showMoreOption) === 'boolean' ? widgetSettings.showMoreOption : (_x = (_w = settings === null || settings === void 0 ? void 0 : settings.widget) === null || _w === void 0 ? void 0 : _w.moreOption) !== null && _x !== void 0 ? _x : true
            };
            this.dashboardWidgetExports.export = {
                excel: typeof (exportSettings === null || exportSettings === void 0 ? void 0 : exportSettings.showExcel) === 'boolean' ? exportSettings.showExcel : (_z = (_y = settings === null || settings === void 0 ? void 0 : settings.export) === null || _y === void 0 ? void 0 : _y.excel) !== null && _z !== void 0 ? _z : true,
                pdf: typeof (exportSettings === null || exportSettings === void 0 ? void 0 : exportSettings.showPDF) === 'boolean' ? exportSettings.showPDF : (_1 = (_0 = settings === null || settings === void 0 ? void 0 : settings.export) === null || _0 === void 0 ? void 0 : _0.pdf) !== null && _1 !== void 0 ? _1 : true,
                image: typeof (exportSettings === null || exportSettings === void 0 ? void 0 : exportSettings.showImage) === 'boolean' ? exportSettings.showImage : (_3 = (_2 = settings === null || settings === void 0 ? void 0 : settings.export) === null || _2 === void 0 ? void 0 : _2.image) !== null && _3 !== void 0 ? _3 : true,
                csv: typeof (exportSettings === null || exportSettings === void 0 ? void 0 : exportSettings.showCSV) === 'boolean' ? exportSettings.showCSV : (_5 = (_4 = settings === null || settings === void 0 ? void 0 : settings.export) === null || _4 === void 0 ? void 0 : _4.csv) !== null && _5 !== void 0 ? _5 : true
            };
            if (!this._isEmptyOrSpaces(options.resourceVersion) && !this._isValidResourceVersion(options.resourceVersion)) {
                this.invalidDetail = true;
                throw new Error(embeddingLocalization_1.errorMessages['InvalidResourceVersion']);
            }
            if (options.enableDomainMasking) {
                return true;
            }
            if (!this._isNullOrUndefined(options.onError)) {
                this.embedOptions.events.onError = options.onError;
            }
            if (this._isEmptyOrSpaces(options.embedContainerId) && this._isNullOrUndefined(options.widgetList)) {
                this.invalidDetail = true;
                throw new Error(embeddingLocalization_1.errorMessages['InvalidEmbedContainerID']);
            }
            if (this._isEmptyOrSpaces(options.serverUrl)) {
                this.invalidDetail = true;
                throw new Error(embeddingLocalization_1.errorMessages['EmptyServerURL']);
            }
            if (options.mode == BoldBI.Mode.AIAssistant) {
                return true;
            }
            if (!this._isUrl(options.serverUrl)) {
                this.invalidDetail = true;
                throw new Error(embeddingLocalization_1.errorMessages['InvalidServerURL']);
            }
            if (!this._isEmptyOrSpaces(options.pinboardName)) {
                return true;
            }
            if (options.mode == BoldBI.Mode.Connection) {
                return true;
            }
            if (options.dashboardPath || (options.dashboardPaths && options.mode !== BoldBI.Mode.DataSource)) {
                const pathsToValidate = options.dashboardPath ? [options.dashboardPath] : options.dashboardPaths;
                pathsToValidate.forEach((path, index) => {
                    pathsToValidate[Number(index)] = `${path.startsWith('/') ? '' : '/'}${path}`.replace(/\/+$/, '');
                    const splitedPath = pathsToValidate[Number(index)].split('/');
                    if (splitedPath.length !== 3 || splitedPath[0] !== '' || splitedPath[1] === '' || splitedPath[2] === '') {
                        throw new Error(embeddingLocalization_1.errorMessages['InvalidDashboardPath'] + path);
                    }
                });
                if (options.dashboardPath) {
                    options.dashboardPath = pathsToValidate[0];
                }
                else {
                    options.dashboardPaths = pathsToValidate;
                }
            }
            if (this._isEmptyOrSpaces(options.dashboardId) && (!options.dashboardIds || !options.dashboardIds.length) && (!options.dashboardPaths || !options.dashboardPaths.length) && this._isEmptyOrSpaces(options.dashboardPath) && options.mode !== BoldBI.Mode.Design && this._isEmptyOrSpaces(options.datasourceId) && this._isEmptyOrSpaces(options.datasourceName)) {
                if (options.mode != BoldBI.Mode.DataSource) {
                    if (this._isEmptyOrSpaces(options.pinboardName) && !this._isNullOrUndefined(options.pinboardName)) {
                        this.invalidDetail = true;
                        throw new Error(embeddingLocalization_1.errorMessages['PinboardNameEmpty']);
                    }
                    else if (this._isEmptyOrSpaces(options.viewId)) {
                        this.invalidDetail = true;
                        if (!this._isNullOrUndefined(options.token) || !this._isNullOrUndefined(options.embedToken)) {
                            throw new Error(embeddingLocalization_1.errorMessages['EmptyDbrdOrViewIDForToken']);
                        }
                        else {
                            throw new Error(embeddingLocalization_1.errorMessages['EmptyDbrdOrViewID']);
                        }
                    }
                }
                else {
                    this.invalidDetail = true;
                    throw new Error(embeddingLocalization_1.errorMessages['EmptyDatasourceDetails']);
                }
            }
            return true;
        });
        const clonedDefaults = JSON.parse(JSON.stringify(default_1.DefaultConstructor));
        Object.assign(this, clonedDefaults, config);
        this.loadDashboard = this.Invoke(function (dashboardId) {
            this._loadDashboard(dashboardId);
        });
        this.loadMultitabDashboard = this.Invoke(function (dashboardIds) {
            this.deprecationMessage('loadMultitabDashboard');
            this._loadMultitabDashboard(dashboardIds);
        });
        this.loadTabbedDashboards = this.Invoke(function (dashboardIds) {
            this.deprecated = false;
            this._loadMultitabDashboard(dashboardIds);
        });
        this.loadView = this.Invoke(function () {
            this._loadView();
        });
        this.loadDashboardWidget = this.Invoke(function (name, dashboardId) {
            this.deprecationMessage('loadDashboardWidget');
            this._loadDashboardWidget(name, dashboardId);
        });
        this.loadAIAssistant = this.Invoke(function () {
            this._loadAIAssistant();
        });
        this.loadWidget = this.Invoke(function (name, dashboardId) {
            this.deprecated = false;
            this.widgetName = name;
            this._loadDashboardWidget(name, dashboardId);
        });
        this.loadMultipleWidgets = this.Invoke(function (dashboardId) {
            this.deprecationMessage('loadMultipleWidgets');
            this._loadMultipleWidgets(dashboardId);
        });
        this.loadWidgets = this.Invoke(function (dashboardId) {
            this.deprecated = false;
            this._loadMultipleWidgets(dashboardId);
        });
        this.loadDesigner = this.Invoke(function (dashboardId) {
            this._loadDesigner(dashboardId);
        });
        /**
         * @param {string} widgetNames - Define the name of the widget to be Refresh.
         * @param {boolean} hideLoader - Define whether to show or hide loading indicator while processing.
         * @param {string} dashboardId - Define the unique id of the dashboard if it is present within the multitab dashboard.
         */
        this.refreshWidgetData = this.Invoke(function (widgetNames, hideLoader, dashboardId) {
            this.deprecationMessage('refreshWidgetData');
            this._refreshWidgetData(widgetNames, hideLoader, dashboardId);
        });
        this.addWidgetToPinboard = this.Invoke(function (dashboardId, widgetId, widgetName) {
            this.deprecationMessage('addWidgetToPinboard');
            this._addWidgetToPinboard(dashboardId, widgetId, widgetName);
        });
        this.saveFilterView = this.Invoke(function (viewParameters, callBackFunc) {
            this.deprecationMessage('saveFilterView');
            this._saveFilterViews(viewParameters, callBackFunc);
        });
        this.saveAsFilterView = this.Invoke(function (viewParameters, callBackFunc) {
            this.deprecationMessage('saveAsFilterView');
            this._saveAsFilterViews(viewParameters, callBackFunc);
        });
        this.updateFilterView = this.Invoke(function (viewParameters, callBackFunc) {
            this.deprecationMessage('updateFilterView');
            this._updateFilterViews(viewParameters, callBackFunc);
        });
        this.getViewsByDashboardId = this.Invoke(function (dashboardId, callBackFunc) {
            this.deprecationMessage('getViewsByDashboardId');
            this._getViewsByDashboardId(dashboardId, callBackFunc);
        });
        this.getViewByViewId = this.Invoke(function (viewId, callBackFunc) {
            this.deprecationMessage('getViewByViewId');
            this._getViewByViewId(viewId, callBackFunc);
        });
        this.deleteFilterView = this.Invoke(function (viewId, callBackFunc) {
            this.deprecationMessage('deleteFilterView');
            this._deleteFilterView(viewId, callBackFunc);
        });
    }
    _loadAIAssistant() {
        if (this._isInvalidEmbed(BoldBI.Mode.AIAssistant, 'EmbedModeInvalid')) {
            return;
        }
        else {
            this._showLoader();
            this._isAIDepdencyLoaded(this);
        }
    }
    _canOptimizeViewerAssets() {
        var _a, _b;
        const options = this.embedOptions;
        return ((_b = (_a = options.settings) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.bundleOptimization) === true && options.mode === BoldBI.Mode.View &&
            options.environment === BoldBI.Environment.Enterprise && this._shouldRenderComponent() &&
            // Public and anonymous-token embeds use the same viewer and widget code. Multi-tab embeds, views
            // (saved filters), widget/pinboard modes and domain masking keep the complete legacy bundles.
            !options.enableDomainMasking && !options.isMultiTabDashboard && !this.isMultiTab &&
            !this.isWidgetMode && !this.isMultipleWidgetMode && !options.widgetList && !options.pinboardName &&
            !options.viewId && !options.viewName &&
            /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(options.dashboardId || '');
    }
    // An anonymous public prefetch starts before the public authorization, so it requested <id>/<requested version>
    // without a token. The designer accepts a supplied layout only for its own path and token, which the
    // authorization supplies (ItemLocation and access token). Bind them here for the same dashboard; the designer still
    // checks the layout revision against its path. Anything else cancels the prefetch and keeps the normal request.
    _bindPublicEarlyFeedback(options) {
        const receipt = this.earlyFeedbackProjection;
        if (!receipt || receipt.isPublic !== true || !options || options._earlyFeedbackProjection !== receipt) {
            return;
        }
        const path = options.dashboardPath, token = options.serviceAuthorizationToken;
        const match = typeof path === 'string' && /^([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})\/(0|[1-9][0-9]{0,8})$/i.exec(path);
        if (match && typeof token === 'string' && token && match[1].toLowerCase() === String(receipt.path).split('/')[0].toLowerCase()) {
            receipt.path = path;
            receipt.authorizationToken = token;
            return;
        }
        options._earlyFeedbackProjection = null;
        if (this.earlyFeedbackDisplay) {
            this.earlyFeedbackDisplay();
            this.earlyFeedbackDisplay = null;
        }
        receipt.abort();
        this.earlyFeedbackProjection = null;
    }
    // A private prefetch of the latest version (<id>/0) starts before the SDK knows the version. Some
    // flows (for example viewer edit) read the published version first and open <id>/<version>, which the
    // designer would reject as a different path: it retires the shown layout, shows its own loader, and
    // requests the layout again. Bind the path for the same dashboard and token instead; the display and
    // the designer still require the layout revision to equal that version.
    _bindEarlyFeedbackVersion(options) {
        const receipt = this.earlyFeedbackProjection;
        if (!receipt || receipt.isPublic === true || !options || options._earlyFeedbackProjection !== receipt ||
            typeof receipt.isCancelled === 'function' && receipt.isCancelled()) {
            return;
        }
        const path = options.dashboardPath, current = String(receipt.path).split('/');
        const match = typeof path === 'string' && /^([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})\/([1-9][0-9]{0,8})$/i.exec(path);
        if (match && current.length === 2 && current[1] === '0' && match[1].toLowerCase() === current[0].toLowerCase() &&
            receipt.authorizationToken === options.serviceAuthorizationToken) {
            receipt.path = path;
        }
    }
    _cancelOptimizedAssetWait() {
        this.optimizedAssetGeneration++;
        if (this.optimizedWrapperWait) {
            this.optimizedWrapperWait();
            this.optimizedWrapperWait = null;
        }
    }
    _startOptimizedViewerBootstrap() {
        this.optimizedAssetAttempted = true;
        this.optimizedAssetPending = true;
        const generation = ++this.optimizedAssetGeneration;
        const owner = this.childContainer;
        const current = () => generation === this.optimizedAssetGeneration && owner && owner.isConnected && owner === this.childContainer;
        const failure = () => {
            if (!current()) {
                return;
            }
            this.optimizedAssetPending = false;
            this.failedDependencyScript = true;
            this.invalidDetail = true;
            this._cancelDependencyWait();
            if (this.earlyFeedbackDisplay) {
                this.earlyFeedbackDisplay();
                this.earlyFeedbackDisplay = null;
            }
            if (this.earlyFeedbackProjection) {
                this.earlyFeedbackProjection.abort();
                this.earlyFeedbackProjection = null;
            }
            this._throwError('Dashboard resources could not be loaded. Reload the page to try again.', this.embedOptions.embedContainerId);
        };
        // Selective core evaluates localized defaults during registration. The
        // aggregate loader formerly waited for this provider; preserve that order.
        this._addedDependentFiles(this, ['designerlocalization.js'], false);
        // The native foundation must bind to the SDK's established jQuery/UI.
        // Do not inject the native dependency aggregate: it includes another jQuery.
        let cancel;
        const timer = setTimeout(() => { if (cancel) {
            cancel();
        } failure(); }, 15000);
        cancel = (0, dependency_readiness_1.waitForDependencyReadiness)(() => {
            var _a, _b;
            return this.failedDependencyScript ||
                (this.pendingDependencyScripts.size === 0 && !!((_a = window.bbEmbed) === null || _a === void 0 ? void 0 : _a.ui) && !!((_b = window.Designer) === null || _b === void 0 ? void 0 : _b.App));
        }, current, () => {
            clearTimeout(timer);
            if (!current()) {
                return;
            }
            if (this.failedDependencyScript) {
                failure();
                return;
            }
            // Same rule as the server viewer (ViewerWidgetTypeGate): when the early layout names a widget
            // type the release cannot render, keep legacy delivery before any selective script runs.
            // The layout is awaited only when the release leaves some widget type unsupported; unknown types
            // (no early layout) then also keep legacy, whether bundleOptimization was defaulted or set explicitly.
            void (0, viewer_assets_1.activateOptimizedViewerAssets)(this.rootUrl, this.embedOptions.nonce, { types: () => this._earlyLayoutWidgetTypes(),
                isCurrent: current }).then(active => {
                if (!current()) {
                    return;
                }
                this.optimizedAssetsActive = active;
                // Localization is still loaded through the existing SDK endpoint.
                // Pending stays true until the complete dependency list is inserted.
                this._loadDepedentFiles();
                this.optimizedAssetPending = false;
                // A reused localization script may emit no new load event. Wake
                // existing per-instance waiters without starting an unrequested open.
                document.dispatchEvent(new Event('boldbi-sdk-resources-ready'));
            }).catch(failure);
        });
        this.optimizedWrapperWait = () => { clearTimeout(timer); cancel(); };
    }
    // Widget types from this instance's prefetched early layout, or null when it is unknown
    // (no prefetch, no layout, failure or a slow response).
    _earlyLayoutWidgetTypes() {
        const owner = this.childContainer;
        const fromReceipt = () => {
            const receipt = this.earlyFeedbackProjection;
            if (!receipt || receipt.owner !== owner || owner !== this.childContainer || receipt.isCancelled()) {
                return Promise.resolve(null);
            }
            return receipt.promise.then(early_feedback_projection_1.earlyLayoutWidgetTypes, () => null);
        };
        // An authorizationServer.url host has no layout request until its early authorization returns
        // (_startEarlyAuthorization); wait for it within the same deadline instead of treating the types as unknown.
        const authorization = this.earlyAuthorization;
        const awaitAuthorization = !this.earlyFeedbackProjection && authorization && authorization.owner === owner && authorization.state === 'pending';
        if (!awaitAuthorization && (!this.earlyFeedbackProjection || this.earlyFeedbackProjection.owner !== owner || this.earlyFeedbackProjection.isCancelled())) {
            return Promise.resolve(null);
        }
        let timer;
        const deadline = new Promise(resolve => { timer = setTimeout(() => resolve(null), 5000); });
        return Promise.race([awaitAuthorization ? authorization.settled.then(fromReceipt) : fromReceipt(), deadline])
            .finally(() => clearTimeout(timer));
    }
    _cancelDependencyWait() {
        this.dependencyWaitGeneration++;
        if (this.dependencyWait) {
            this.dependencyWait();
            this.dependencyWait = null;
        }
    }
    _trackDependencyScript(node, inserted = false) {
        var _a, _b, _c, _d;
        if ((((_b = (_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.earlyFeedback) !== true && ((_d = (_c = this.embedOptions.settings) === null || _c === void 0 ? void 0 : _c.viewer) === null || _d === void 0 ? void 0 : _d.bundleOptimization) !== true) || this.embedOptions.mode !== BoldBI.Mode.View)
            return;
        let state = dependencyScriptStates.get(node);
        if (!state) {
            if (!inserted) {
                this.unknownDependencyScript = true;
                return;
            }
            state = { status: 'loading' };
            dependencyScriptStates.set(node, state);
            const loaded = () => { state.status = 'loaded'; clean(); };
            const failed = () => { state.status = 'failed'; clean(); };
            const clean = () => { node.removeEventListener('load', loaded); node.removeEventListener('error', failed); };
            node.addEventListener('load', loaded);
            node.addEventListener('error', failed);
        }
        if (state.status === 'loaded' || this.pendingDependencyScripts.has(node))
            return;
        if (state.status === 'failed') {
            this.failedDependencyScript = true;
            return;
        }
        this.pendingDependencyScripts.add(node);
        const loaded = () => { this.pendingDependencyScripts.delete(node); clean(); };
        const failed = () => { this.failedDependencyScript = true; this.pendingDependencyScripts.delete(node); clean(); };
        const clean = () => { node.removeEventListener('load', loaded); node.removeEventListener('error', failed); };
        node.addEventListener('load', loaded);
        node.addEventListener('error', failed);
        this.dependencyScriptCleanup.push(clean);
    }
    _areViewerDependenciesReady() {
        return window.bbEmbed instanceof Function && window.BoldBIDashboard instanceof Object &&
            !this._isNullOrUndefined(window.BoldBIDashboard) && window.BoldBIDashboard.Designer instanceof Object &&
            window.BoldBIDashboardDesigner instanceof Function && !this._isEmptyOrSpaces(this.designerRootUrl) && window.Designer instanceof Object &&
            this._isFullBundleReady();
    }
    // A lightweight (selective) viewer page already defines the shared designer globals above, so an embed that added the
    // full bundle on top (see _loadDepedentFiles) must also wait for what only the full bundle defines: its own authoring
    // mode, and for legacy viewers (saved view, pinboard, multi-tab) the DesignMode constructor the selective release lacks.
    _isFullBundleReady() {
        if (this.fullBundleOverSelective && typeof window.BoldBIDashboard.DesignMode !== 'function') {
            return false;
        }
        switch (this.embedOptions.mode) {
            case BoldBI.Mode.Design: return typeof window.BoldBIDashboard.DesignMode === 'function';
            case BoldBI.Mode.DataSource: return typeof window.BoldBIDashboard.DataSourceMode === 'function';
            case BoldBI.Mode.Connection: return typeof window.BoldBIDashboard.ConnectionMode === 'function';
            default: return true;
        }
    }
    _canPrefetchSuppliedEarlyFeedback() {
        var _a, _b, _c, _d, _e;
        return ((_b = (_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.earlyFeedback) === true && this.embedOptions.mode === BoldBI.Mode.View &&
            !(this.embedOptions.enableDomainMasking ||
                ((_c = this.embedOptions.authorizationServer) === null || _c === void 0 ? void 0 : _c.url) || ((_d = this.embedOptions.authorizationServer) === null || _d === void 0 ? void 0 : _d.authorizionComplete) ||
                ((_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.onAjaxStart) || this.embedOptions.ajaxBeforeLoad || this.isMultiTab || this.embedOptions.isMultiTabDashboard || this.isWidgetMode || this.isMultipleWidgetMode ||
                // Anonymous-token and public embeds have their own layout request (see _prefetchSuppliedEarlyFeedback);
                // multi-tab parents (no single layout) keep the normal loader.
                this.embedOptions.pinboardName || this.embedOptions.viewId || this.embedOptions.viewName);
    }
    // Same single-dashboard scope as _canPrefetchSuppliedEarlyFeedback, for a host that authorizes through
    // authorizationServer.url. Without this, the URL is only called after every heavy dependency loads, so neither the
    // early layout (skeleton) nor the widget types for selective bundles are known in time. Hosts with authorization
    // hooks, domain masking, multi-tab, pinboard, widget, saved-view, public, anonymous or token flows keep the
    // ordinary path unchanged.
    _canPrefetchEarlyAuthorization() {
        var _a, _b, _c, _d;
        const options = this.embedOptions, server = options.authorizationServer;
        return ((_b = (_a = options.settings) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.earlyFeedback) === true && options.mode === BoldBI.Mode.View &&
            typeof (server === null || server === void 0 ? void 0 : server.url) === 'string' && server.url.trim() !== '' && !server.data && !server.authorizionComplete &&
            !options.token && !options.embedToken && !options.isPublicDashboard && !((_c = options.anonymousToken) === null || _c === void 0 ? void 0 : _c.isEnabled) &&
            !(options.enableDomainMasking || ((_d = options.events) === null || _d === void 0 ? void 0 : _d.onAjaxStart) || options.ajaxBeforeLoad ||
                this.isMultiTab || options.isMultiTabDashboard || this.isWidgetMode || this.isMultipleWidgetMode || options.widgetList ||
                options.pinboardName || options.viewId || options.viewName) &&
            /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(options.dashboardId || '');
    }
    _cancelEarlyAuthorization() {
        var _a;
        const record = this.earlyAuthorization;
        if (!record) {
            return;
        }
        this.earlyAuthorization = null;
        if (record.state === 'pending') {
            record.state = 'failed';
            try {
                (_a = record.request) === null || _a === void 0 ? void 0 : _a.abort();
            }
            catch (_) { /* already finished */ }
        }
        record.waiters = [];
        record.settle();
    }
    // Starts the host's authorization URL request in parallel with the heavy dependencies. A successful response starts
    // the same early layout request and skeleton as supplied authorization data. Any error or failure here only leaves
    // the ordinary path: the response (or error) is delivered to the normal render through _useEarlyAuthorization.
    _startEarlyAuthorization() {
        this._cancelEarlyAuthorization();
        if (!this._canPrefetchEarlyAuthorization()) {
            return;
        }
        const server = this.embedOptions.authorizationServer;
        let settle = null;
        const settled = new Promise(resolve => { settle = resolve; });
        const record = { owner: this.childContainer, dashboardId: this.embedOptions.dashboardId, url: server.url,
            headers: this._authorizationHeadersKey(server.headers), request: null,
            state: 'pending', response: null, status: 0, statusText: '', consumed: false, waiters: [], settled,
            settle: () => { if (settle) {
                const done = settle;
                settle = null;
                done();
            } } };
        const finish = (state, response, status, statusText) => {
            if (this.earlyAuthorization !== record || record.state !== 'pending') {
                return;
            }
            record.state = state;
            record.response = response;
            record.status = status;
            record.statusText = statusText;
            if (state === 'ready' && response && response.Status === true) {
                try {
                    this._prefetchSuppliedEarlyFeedback(record);
                }
                catch (_) { /* optional feedback only */ }
            }
            record.settle();
            record.waiters.splice(0).forEach((waiter) => waiter());
        };
        try {
            const http = new XMLHttpRequest();
            record.request = http;
            http.open('POST', server.url, true);
            http.responseType = 'json';
            http.setRequestHeader('Content-type', 'application/json');
            for (const key in server.headers) {
                if (Object.prototype.hasOwnProperty.call(server.headers, key)) {
                    http.setRequestHeader(key, server.headers[`${key}`]);
                }
            }
            http.onreadystatechange = () => {
                if (http.readyState !== 4) {
                    return;
                }
                if (http.status === 200) {
                    let response = http.response;
                    try {
                        response = typeof http.response === 'object' ? http.response : JSON.parse(http.response);
                    }
                    catch (_) {
                        finish('failed', null, http.status, http.statusText);
                        return;
                    }
                    finish('ready', response, http.status, http.statusText);
                }
                else {
                    finish('failed', null, http.status, http.statusText);
                }
            };
            this.earlyAuthorization = record;
            http.send(JSON.stringify(this._authorizationRequest().data));
        }
        catch (_) {
            // Request could not start: the normal authorization request runs after dependencies, as before.
            if (this.earlyAuthorization === record) {
                this._cancelEarlyAuthorization();
            }
            else {
                record.settle();
            }
        }
    }
    // The headers the early request was sent with, as a comparable value: a host that changes them (for example a new
    // Authorization token) before the normal request gets a fresh request with the new headers instead of the early one.
    _authorizationHeadersKey(headers) {
        if (!headers || typeof headers !== 'object') {
            return '{}';
        }
        const own = {};
        Object.keys(headers).sort().forEach((key) => { own[`${key}`] = String(headers[`${key}`]); });
        return JSON.stringify(own);
    }
    // Hands the early response to the normal render once, in place of a second request. Returns false (the caller then
    // makes the ordinary request) when there is no early request for this same load, dashboard, URL and headers.
    _useEarlyAuthorization(dashboardId) {
        var _a, _b;
        const record = this.earlyAuthorization;
        if (!record || record.consumed) {
            return false;
        }
        if (record.owner !== this.childContainer || record.dashboardId !== dashboardId ||
            record.url !== ((_a = this.embedOptions.authorizationServer) === null || _a === void 0 ? void 0 : _a.url) ||
            record.headers !== this._authorizationHeadersKey((_b = this.embedOptions.authorizationServer) === null || _b === void 0 ? void 0 : _b.headers) ||
            !this._canPrefetchEarlyAuthorization()) {
            this._cancelEarlyAuthorization();
            return false;
        }
        record.consumed = true;
        const deliver = () => {
            if (this.earlyAuthorization !== record) {
                return;
            }
            // Same outcomes as _xhrRequestHelper for the ordinary request.
            if (record.state === 'ready') {
                this._authorizeResponse = record.response;
                this._renderDashboard(record.response);
            }
            else if (record.status === 404) {
                this._throwError(embeddingLocalization_1.errorMessages['ServerNotFound']);
            }
            else {
                this._throwError(record.statusText);
            }
        };
        if (record.state === 'pending') {
            record.waiters.push(deliver);
        }
        else {
            deliver();
        }
        return true;
    }
    _prefetchSuppliedEarlyFeedback(earlyAuthorization) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v;
        if (this.earlyFeedbackDisplay) {
            this.earlyFeedbackDisplay();
            this.earlyFeedbackDisplay = null;
        }
        if (this.earlyFeedbackProjection) {
            this.earlyFeedbackProjection.abort();
            this.earlyFeedbackProjection = null;
        }
        // Existing private authorization is already available before heavy SDK dependencies.
        // Custom authorization/Ajax hooks keep the normal runtime request path.
        // earlyAuthorization: the response of the early authorizationServer.url request (_startEarlyAuthorization),
        // used exactly like supplied authorizationServer.data.
        if (earlyAuthorization ? !(this.earlyAuthorization === earlyAuthorization && this._canPrefetchEarlyAuthorization())
            : !this._canPrefetchSuppliedEarlyFeedback())
            return;
        try {
            let path, token, isPublic = false;
            if (!earlyAuthorization && this.embedOptions.isPublicDashboard && !this.embedOptions.token && !this.embedOptions.embedToken && !((_a = this.embedOptions.authorizationServer) === null || _a === void 0 ? void 0 : _a.data)) {
                // Anonymous public dashboard: no token yet. The service validates the dashboard as public; the path and
                // token are bound to the designer's values once the public authorization arrives (_bindPublicEarlyFeedback).
                path = this.embedOptions.dashboardId + '/' + this.embedOptions.customDashboardVersion;
                token = null;
                isPublic = true;
            }
            else if (!earlyAuthorization && (this.embedOptions.token || this.embedOptions.embedToken)) {
                // Existing private token contracts already identify the requested
                // dashboard; the service freshly validates that identity/token.
                path = this.embedOptions.dashboardId + '/' + this.embedOptions.customDashboardVersion;
                token = this.embedOptions.token || this.embedOptions.embedToken;
            }
            else {
                const response = earlyAuthorization ? earlyAuthorization.response : (_b = this.embedOptions.authorizationServer) === null || _b === void 0 ? void 0 : _b.data;
                if (!response || response.Status !== true || !response.Data || Array.isArray(response.Data))
                    return;
                const data = response.Data;
                const item = typeof data.ItemDetail === 'string' ? JSON.parse(data.ItemDetail) : data.ItemDetail;
                if (!item || item.IsPublic || !item.Id || item.Id.toLowerCase() !== this.embedOptions.dashboardId.toLowerCase() ||
                    typeof item.ItemLocation !== 'string' || item.ItemLocation.split('/')[0].toLowerCase() !== item.Id.toLowerCase())
                    return;
                path = item.ItemLocation;
                token = data.access_token;
            }
            const site = this.siteIdentifier ? this.siteIdentifier.replace(/^site\//i, '') : '';
            this.earlyFeedbackProjection = (0, early_feedback_projection_1.prefetchEarlyFeedbackProjection)(this.childContainer, path, this.designerRootUrl, this.baseUrl, site, token, isPublic ? false : !this._isJwtFormat(token), isPublic);
            if (this.earlyFeedbackProjection && this.earlyFeedbackAssets) {
                const receipt = this.earlyFeedbackProjection, owner = this.childContainer;
                const dashboardId = this.embedOptions.dashboardId, serviceUrl = this.designerRootUrl, tenantUrl = this.baseUrl, siteIdentifier = this.siteIdentifier, serverUrl = this.embedOptions.serverUrl, requestedVersion = this.embedOptions.customDashboardVersion, legacyHeader = (_c = this.embedOptions.dashboardSettings) === null || _c === void 0 ? void 0 : _c.showHeader, viewerHeader = (_e = (_d = this.embedOptions.settings) === null || _d === void 0 ? void 0 : _d.viewer) === null || _e === void 0 ? void 0 : _e.header, directToken = this.embedOptions.token, embedToken = this.embedOptions.embedToken, suppliedAuthorization = (_f = this.embedOptions.authorizationServer) === null || _f === void 0 ? void 0 : _f.data;
                const header = typeof ((_g = this.embedOptions.dashboardSettings) === null || _g === void 0 ? void 0 : _g.showHeader) === 'boolean'
                    ? this.embedOptions.dashboardSettings.showHeader : (_k = (_j = (_h = this.embedOptions.settings) === null || _h === void 0 ? void 0 : _h.viewer) === null || _j === void 0 ? void 0 : _j.header) !== null && _k !== void 0 ? _k : true;
                const deferral = { nodes: [], settled: false };
                this.earlyFeedbackDisplay = (0, early_feedback_display_1.beginEarlyFeedbackDisplay)(owner, document.getElementById(this.embedOptions.embedContainerId), receipt, this.earlyFeedbackAssets, { showToolbar: header != false,
                    // Same appearance that selects this embed's theme definition stylesheet.
                    darkTheme: !this._resolveThemeBoolean((_m = (_l = this.embedOptions.settings) === null || _l === void 0 ? void 0 : _l.theme) === null || _m === void 0 ? void 0 : _m.localTheme, (_p = (_o = this.embedOptions.dashboardSettings) === null || _o === void 0 ? void 0 : _o.themeSettings) === null || _p === void 0 ? void 0 : _p.isLocalTheme) &&
                        String(this._resolveThemeString((_s = (_r = (_q = this.embedOptions) === null || _q === void 0 ? void 0 : _q.settings) === null || _r === void 0 ? void 0 : _r.theme) === null || _s === void 0 ? void 0 : _s.appearance, (_v = (_u = (_t = this.embedOptions) === null || _t === void 0 ? void 0 : _t.dashboardSettings) === null || _u === void 0 ? void 0 : _u.themeSettings) === null || _v === void 0 ? void 0 : _v.appearance, 'light')).toLowerCase() === 'dark',
                    isCurrent: () => {
                        var _a, _b, _c, _d, _e, _f, _g, _h;
                        return this.earlyFeedbackProjection === receipt && this.childContainer === owner &&
                            this.embedOptions.dashboardId === dashboardId && this.designerRootUrl === serviceUrl &&
                            this.embedOptions.customDashboardVersion === requestedVersion &&
                            ((_a = this.embedOptions.dashboardSettings) === null || _a === void 0 ? void 0 : _a.showHeader) === legacyHeader && ((_c = (_b = this.embedOptions.settings) === null || _b === void 0 ? void 0 : _b.viewer) === null || _c === void 0 ? void 0 : _c.header) === viewerHeader &&
                            this.baseUrl === tenantUrl && this.siteIdentifier === siteIdentifier && this.embedOptions.serverUrl === serverUrl &&
                            this.embedOptions.token === directToken && this.embedOptions.embedToken === embedToken &&
                            (earlyAuthorization
                                // Early URL response: still this load's request, same URL, same token, same scope.
                                ? this.earlyAuthorization === earlyAuthorization &&
                                    ((_d = this.embedOptions.authorizationServer) === null || _d === void 0 ? void 0 : _d.url) === earlyAuthorization.url &&
                                    ((_f = (_e = earlyAuthorization.response) === null || _e === void 0 ? void 0 : _e.Data) === null || _f === void 0 ? void 0 : _f.access_token) === token &&
                                    this._canPrefetchEarlyAuthorization()
                                : ((_g = this.embedOptions.authorizationServer) === null || _g === void 0 ? void 0 : _g.data) === suppliedAuthorization &&
                                    (directToken || embedToken || ((suppliedAuthorization === null || suppliedAuthorization === void 0 ? void 0 : suppliedAuthorization.Status) === true ? (_h = suppliedAuthorization === null || suppliedAuthorization === void 0 ? void 0 : suppliedAuthorization.Data) === null || _h === void 0 ? void 0 : _h.access_token : null)) === token &&
                                    this._canPrefetchSuppliedEarlyFeedback());
                    },
                    onPendingEnd: () => {
                        deferral.settled = true;
                        if (this.earlyFeedbackLoaderDeferral === deferral) {
                            this.earlyFeedbackLoaderDeferral = null;
                        }
                        // Same task as the display's restore/mount: no blank or duplicate loader frame.
                        deferral.nodes.splice(0).forEach((node) => this._removeClass(node, 'viewer-blue-loader'));
                    } });
                if (!deferral.settled) {
                    this.earlyFeedbackLoaderDeferral = deferral;
                }
            }
        }
        catch (_) { /* Invalid supplied data retains ordinary authorization/error handling. */ }
    }
    _loadDashboard(dashboardId) {
        if (this._isInvalidEmbed(BoldBI.Mode.View, 'EmbedModeInvalid')) {
            return;
        }
        if (dashboardId != undefined) {
            this.embedOptions.dashboardId = dashboardId;
        }
        if (this._isEmptyOrSpaces(this.embedOptions.dashboardId) && this._isEmptyOrSpaces(this.embedOptions.dashboardPath) && this._isEmptyOrSpaces(this.embedOptions.ViewId)) {
            throw new Error(embeddingLocalization_1.errorMessages['EmptyDbrdOrViewID']);
        }
        if (this.embedOptions.anonymousToken.isEnabled) {
            const { groupName, userEmail, userIdentifier } = this.embedOptions.anonymousToken;
            if (this._isEmptyOrSpaces(groupName) && this._isEmptyOrSpaces(userEmail) && this._isEmptyOrSpaces(userIdentifier)) {
                throw new Error(embeddingLocalization_1.errorMessages['AnonymousEmailandGroup']);
            }
            if (this._isEmptyOrSpaces(groupName)) {
                throw new Error(embeddingLocalization_1.errorMessages['AnonymousGroup']);
            }
            if (this._isEmptyOrSpaces(userEmail) && this._isEmptyOrSpaces(userIdentifier)) {
                throw new Error(embeddingLocalization_1.errorMessages['AnonymousEmail']);
            }
        }
        if (!this._checkWidgetList()) {
            if (this._shouldRenderComponent()) {
                this.embedOptions.dashboardIds = [];
                this.embedOptions.dashboardPaths = [];
                this._setEmbedDefaults();
                this.isDashboardRendering = true;
                this._cancelDependencyWait();
                this._startEarlyAuthorization();
                this._prefetchSuppliedEarlyFeedback();
                this._showLoader();
                this._isDependencyLoaded(this);
            }
            else if (this._shouldRenderIframe()) {
                this._createIframe(this._getDashboardIframeUrl());
            }
        }
    }
    _loadMultitabDashboard(dashboardIds) {
        var _a, _b;
        if (this._isInvalidEmbed(BoldBI.Mode.View, 'EmbedModeInvalid')) {
            return;
        }
        if (dashboardIds !== undefined && dashboardIds !== null) {
            this.embedOptions.dashboardIds = dashboardIds;
        }
        if (this.embedOptions.embedToken || this.embedOptions.token) {
            throw new Error(embeddingLocalization_1.errorMessages['UnableMultitabDashboardToken']);
        }
        if ((_a = this.embedOptions.dashboardIds) === null || _a === void 0 ? void 0 : _a.length) {
            this.embedOptions.dashboardIds = Array.from(new Set(this.embedOptions.dashboardIds));
        }
        if ((_b = this.embedOptions.dashboardPaths) === null || _b === void 0 ? void 0 : _b.length) {
            this.embedOptions.dashboardPaths = Array.from(new Set(this.embedOptions.dashboardPaths));
        }
        if (this._shouldRenderComponent()) {
            this.embedOptions.viewId = '';
            this.embedOptions.viewName = '';
            this._setEmbedDefaults();
            this._showLoader();
            this._isDependencyLoaded(this);
        }
        else if (this._isStrictCspIframeFallbackEnabled()) {
            this._throwError(embeddingLocalization_1.errorMessages['StrictCspIframeFallbackUnsupported']);
        }
    }
    _loadView() {
        if (this._isInvalidEmbed(BoldBI.Mode.View, 'EmbedModeInvalid')) {
            return;
        }
        if (this.embedOptions.viewId == '' && this.embedOptions.viewName == '') {
            throw new Error(embeddingLocalization_1.errorMessages['EmptyViewDetails']);
        }
        if (this._shouldRenderComponent()) {
            this.embedOptions.dashboardIds = [];
            this.embedOptions.dashboardPaths = [];
            this._setEmbedDefaults();
            this.isDashboardViewRendering = true;
            this._showLoader();
            this._isDependencyLoaded(this);
        }
        else if (this._isStrictCspIframeFallbackEnabled()) {
            this._throwError(embeddingLocalization_1.errorMessages['StrictCspIframeFallbackUnsupported']);
        }
    }
    _loadDashboardWidget(name, dashboardId) {
        if (this._isEmptyOrSpaces(name)) {
            throw new Error(embeddingLocalization_1.errorMessages['EmptyWidgetID']);
        }
        if (this._isInvalidEmbed(BoldBI.Mode.View, 'UnableWidgetRender')) {
            return;
        }
        if (this.embedOptions.pinboardName != '' && this.pinBoardRendered) {
            this.embedOptions.pinboardName = '';
        }
        if (!this._checkWidgetList()) {
            if (this._shouldRenderComponent()) {
                this.embedOptions.viewId = '';
                this.embedOptions.viewName = '';
                this.embedOptions.dashboardIds = [];
                this.embedOptions.dashboardPaths = [];
                this._setEmbedDefaults();
                this.isWidgetMode = true;
                this.widgetName = name;
                this._showLoader();
                this._isDependencyLoaded(this, dashboardId);
            }
            else if (this._isStrictCspIframeFallbackEnabled()) {
                this._throwError(embeddingLocalization_1.errorMessages['StrictCspIframeFallbackUnsupported']);
            }
            else if (this._shouldRenderIframe()) {
                this._createIframe(this._getDashboardIframeUrl());
            }
        }
    }
    _loadMultipleWidgets(dashboardId) {
        if (this.embedOptions.widgetList == '') {
            throw new Error(embeddingLocalization_1.errorMessages['EmptyWidgetList']);
        }
        if (this._isInvalidEmbed(BoldBI.Mode.View, 'EmbedModeInvalid')) {
            return;
        }
        if (dashboardId != undefined) {
            this.embedOptions.dashboardId = dashboardId;
        }
        if (this.embedOptions.embedToken || this.embedOptions.token) {
            throw new Error(embeddingLocalization_1.errorMessages['UnableMultipleWidgetsToken']);
        }
        if (this._shouldRenderComponent()) {
            this._setEmbedDefaults();
            this.isWidgetMode = true;
            this.isMultipleWidgetMode = true;
            this.loadMultipleWidget = true;
            const checkjQueryLoaded = setInterval(() => {
                if (window.jQuery) {
                    clearInterval(checkjQueryLoaded);
                    if (this._widgetNamesEmpty()) {
                        this._isDependencyLoaded(this, dashboardId);
                    }
                }
            }, 1000);
        }
        else if (this._isStrictCspIframeFallbackEnabled()) {
            this._throwError(embeddingLocalization_1.errorMessages['StrictCspIframeFallbackUnsupported']);
        }
    }
    _loadDesigner(dashboardId) {
        if (this._isInvalidEmbed(BoldBI.Mode.Design, 'EmbedModeInvalid')) {
            return;
        }
        if (dashboardId != undefined) {
            this.embedOptions.dashboardId = dashboardId;
        }
        if (!this._checkWidgetList()) {
            if (this._shouldRenderComponent()) {
                this._setEmbedDefaults();
                this.isDashboardRendering = true;
                this._showLoader();
                this._isDependencyLoaded(this);
            }
            else if (this._shouldRenderIframe()) {
                this._createIframe(this._getDesignerIframeUrl());
            }
        }
    }
    _shouldRenderComponent() {
        return this.embedOptions.embedType == BoldBI.EmbedType.Component && !this._isStrictCspIframeFallbackEnabled();
    }
    _shouldRenderIframe() {
        return this.embedOptions.embedType == BoldBI.EmbedType.IFrame || this._isStrictCspIframeFallbackEnabled();
    }
    _isStrictCspIframeFallbackEnabled() {
        var _a;
        return this.embedOptions.embedType == BoldBI.EmbedType.Component &&
            (this.useIframeForStrictCsp === true ||
                this.embedOptions.useIframeForStrictCsp === true ||
                ((_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.useIframeForStrictCsp) === true);
    }
    _getDashboardIframeUrl() {
        if (this._isStrictCspIframeFallbackEnabled() && this._isEmptyOrSpaces(this.embedOptions.dashboardId) && !this._hasConfiguredIframeUrl()) {
            this._throwError(embeddingLocalization_1.errorMessages['StrictCspIframeFallbackUnsupported']);
        }
        return this._getConfiguredIframeUrl(`${this.embedOptions.serverUrl}/dashboards/${this.embedOptions.dashboardId}`);
    }
    _getDesignerIframeUrl() {
        if (this._isStrictCspIframeFallbackEnabled() && this._isEmptyOrSpaces(this.embedOptions.dashboardId) && !this._hasConfiguredIframeUrl()) {
            this._throwError(embeddingLocalization_1.errorMessages['StrictCspIframeFallbackUnsupported']);
        }
        return this._getConfiguredIframeUrl(`${this.embedOptions.serverUrl}/dashboard-designer/${this.embedOptions.dashboardId}`);
    }
    _getDatasourceIframeUrl() {
        if (this._isStrictCspIframeFallbackEnabled() && this._isEmptyOrSpaces(this.embedOptions.datasourceId) && !this._hasConfiguredIframeUrl()) {
            this._throwError(embeddingLocalization_1.errorMessages['StrictCspIframeFallbackUnsupported']);
        }
        return this._getConfiguredIframeUrl(`${this.embedOptions.serverUrl}/datasource-designer/${this.embedOptions.datasourceId}`);
    }
    _hasConfiguredIframeUrl() {
        var _a;
        return !this._isEmptyOrSpaces(this.embedOptions.iframeUrl) ||
            !this._isEmptyOrSpaces((_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.iframeUrl);
    }
    _getConfiguredIframeUrl(defaultUrl) {
        var _a;
        const iframeUrl = !this._isEmptyOrSpaces(this.embedOptions.iframeUrl)
            ? this.embedOptions.iframeUrl
            : !this._isEmptyOrSpaces((_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.iframeUrl)
                ? this.embedOptions.settings.iframeUrl
                : defaultUrl;
        return this._appendIframeEmbedQuery(iframeUrl);
    }
    _appendIframeEmbedQuery(url) {
        try {
            const parsedUrl = new URL(url, window.location.href);
            if (!parsedUrl.searchParams.has('isembed')) {
                parsedUrl.searchParams.set('isembed', 'true');
            }
            return parsedUrl.toString();
        }
        catch (_a) {
            return url.indexOf('?') >= 0 ? `${url}&isembed=true` : `${url}?isembed=true`;
        }
    }
    _createIframe(url) {
        var _a;
        const iframe = document.createElement('iframe');
        iframe.frameBorder = 0;
        iframe.width = this.embedOptions.width;
        iframe.height = this.embedOptions.height;
        iframe.id = `${this.embedOptions.embedContainerId}_${this.embedOptions.dashboardId || this.embedOptions.datasourceId || 'iframe'}`;
        iframe.allowfullscreen = this.embedOptions.dashboardSettings.showFullScreen;
        iframe.setAttribute('src', url);
        (_a = document.getElementById(this.embedOptions.embedContainerId)) === null || _a === void 0 ? void 0 : _a.appendChild(iframe);
    }
    _setEmbedDefaults() {
        this.isWidgetMode = false;
        this.isMultipleWidgetMode = false;
        this.loadMultipleWidget = false;
        this.widgetName = '';
        this.isDashboardViewMode = false;
        this.dashboardViewName = '';
        this.isDashboardRendering = false;
        this.isPinboardRendering = false;
        this.isDashboardViewRendering = false;
    }
    _isInvalidEmbed(expectedMode, errorMessage) {
        if (this.invalidDetail) {
            return true;
        }
        if (this.embedOptions.mode !== expectedMode) {
            throw new Error(embeddingLocalization_1.errorMessages[errorMessage]);
        }
        if (this.embedOptions.pinboardName != '') {
            this.embedOptions.pinboardName = '';
        }
        return false;
    }
    _refreshWidgetData(widgetNames, hideLoader, dashboardId) {
        if (Array.isArray(widgetNames) == true) {
            if (this.isMultiTab) {
                const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
                for (let i = 0; i < dashboardContainer.length; i++) {
                    if (bbEmbed(dashboardContainer[`${i}`]).attr('id').includes(dashboardId.toString().replaceAll('-', '')) > 0) {
                        const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                        const dbrdInstance = this._getDashboardInstance(embedId);
                        if (dbrdInstance != undefined) {
                            dbrdInstance.refreshWidget(widgetNames, hideLoader);
                        }
                        break;
                    }
                }
            }
            else if (this.isMultipleWidgetMode) {
                this._multipleWidgets('refreshWidget', widgetNames, hideLoader);
            }
            else {
                const dbrdInstance = this._getDashboardInstance();
                if (dbrdInstance != undefined) {
                    dbrdInstance.refreshWidget(widgetNames, hideLoader);
                }
            }
        }
        else {
            throw new Error(embeddingLocalization_1.errorMessages['ArrayWidgetNames']);
        }
    }
    _addWidgetToPinboard(dashboardId, widgetId, widgetName) {
        if (!this._isEmptyOrSpaces(dashboardId) && !this._isEmptyOrSpaces(widgetId) && !this._isEmptyOrSpaces(widgetName)) {
            const specialCharsRegex = /^[a-zA-Z0-9!@$^ ()_=\-}{.`~]*$/;
            if (!(specialCharsRegex.test(widgetName))) {
                throw new Error(embeddingLocalization_1.errorMessages['WidgetNameSpecialChar']);
            }
            const homepageItemId = bbEmbed('#widget-container').attr('data-homepage-id');
            const that = this;
            const embedQueryString = 'embed_nonce=' + this._uuidv4Generator() +
                '&homepageId=' + homepageItemId +
                '&isPinUpdate=' + true +
                '&pinWidgetId=' + widgetId +
                '&pinDashbooardId=' + dashboardId +
                '&pinWidgetName=' + (this._isNullOrUndefined(widgetName) ? null : widgetName) +
                '&pinboard_name=' + this.embedOptions.pinboardName +
                '&embed_mode=' + this.embedOptions.mode +
                '&embed_timestamp=' + Math.round((new Date()).getTime() / 1000) +
                '&embed_expirationtime=' + this.embedOptions.expirationTime;
            const data = {
                embedQuerString: encodeURI(embedQueryString),
                embedQueryString: encodeURI(embedQueryString),
                dashboardServerApiUrl: this.dashboardServerApiUrl
            };
            this._xhrRequestHelper('POST', this.embedOptions.authorizationServer.url, data, this.embedOptions.authorizationServer.headers, function (result) {
                if (result.Status) {
                    that._addWidgetInPinboard(result.Data);
                }
                else if (!result.Status) {
                    that._throwError(embeddingLocalization_1.errorMessages['UnableAddWidget'] + result.Message);
                }
            });
        }
        else if (this._isEmptyOrSpaces(dashboardId) || this._isEmptyOrSpaces(widgetId)) {
            throw new Error(embeddingLocalization_1.errorMessages['InvalidDbrdAndWidget']);
        }
        else {
            throw new Error(embeddingLocalization_1.errorMessages['InvalidWidgetName']);
        }
    }
    _makeAjaxRequest(method, url, data, callBackFunc, additionalData = {}, successMethodName) {
        const token = this._validatetoken(this.accessToken);
        const context = this;
        bbEmbed.ajax({
            async: false,
            type: method,
            url,
            headers: { 'Authorization': token },
            data: JSON.stringify(data),
            contentType: 'application/json',
            success: function (result) {
                context[successMethodName](result, callBackFunc, context, additionalData);
            },
            error: function (jqXHR) {
                context.ajaxErrorFnc(jqXHR);
            }
        });
    }
    _saveFilterViews(viewParameters, callBackFunc) {
        const isGuidDbrd = this._isValidGuid(viewParameters.ItemId);
        const isGuidChildDbrd = this.isMultiTab ? this._isValidGuid(viewParameters.ChildItemId) : false;
        if ((!this._isEmptyOrSpaces(viewParameters.ViewName)) && (!this._isEmptyOrSpaces(viewParameters.QueryString)) && ((this.isMultiTab && isGuidChildDbrd && isGuidDbrd) || (isGuidDbrd))) {
            const data = {
                'ViewName': viewParameters.ViewName,
                'ItemId': viewParameters.ItemId,
                'QueryString': viewParameters.QueryString,
                'IsPublic': false,
                'ChildItemId': this.isMultiTab ? viewParameters.ChildItemId : null,
                'IsDefault': viewParameters.IsDefault ? viewParameters.IsDefault : false
            };
            this._makeAjaxRequest('POST', `${this.dashboardServerApiUrl}/v4.0/dashboards/views`, data, callBackFunc, viewParameters, '_saveViewSuccess');
        }
        else {
            if (!isGuidDbrd) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidDashboardID']);
            }
            if (this.isMultiTab && !isGuidChildDbrd) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidChildDbrdID']);
            }
            if (this._isEmptyOrSpaces(viewParameters.ViewName)) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidViewName']);
            }
            if (this._isEmptyOrSpaces(viewParameters.QueryString)) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidQueryString']);
            }
        }
    }
    _saveAsFilterViews(viewParameters, callBackFunc) {
        const isGuidDbrd = this._isValidGuid(viewParameters.ItemId);
        const isGuidChildDbrd = this.isMultiTab ? this._isValidGuid(viewParameters.ChildItemId) : false;
        if ((!this._isEmptyOrSpaces(viewParameters.ViewName)) && (!this._isEmptyOrSpaces(viewParameters.QueryString)) && ((this.isMultiTab && isGuidChildDbrd && isGuidDbrd) || (isGuidDbrd))) {
            const data = {
                'ViewName': viewParameters.ViewName,
                'ItemId': viewParameters.ItemId,
                'QueryString': viewParameters.QueryString,
                'ChildItemId': this.isMultiTab ? viewParameters.ChildItemId : null,
                'IsDefault': viewParameters.IsDefault ? viewParameters.IsDefault : false
            };
            this._makeAjaxRequest('POST', `${this.dashboardServerApiUrl}/v4.0/dashboards/views`, data, callBackFunc, viewParameters, '_saveViewSuccess');
        }
        else {
            if (!isGuidDbrd) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidDashboardID']);
            }
            if (this.isMultiTab && !isGuidChildDbrd) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidChildDbrdID']);
            }
            if (this._isEmptyOrSpaces(viewParameters.ViewName)) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidViewName']);
            }
            if (this._isEmptyOrSpaces(viewParameters.QueryString)) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidQueryString']);
            }
        }
    }
    _updateFilterViews(viewParameters, callBackFunc) {
        const isGuidDbrd = this._isValidGuid(viewParameters.DashboardId);
        const isGuidView = this._isValidGuid(viewParameters.ViewId);
        if (isGuidDbrd && (!this._isEmptyOrSpaces(viewParameters.QueryString)) && isGuidView) {
            const data = {
                'ViewId': viewParameters.ViewId,
                'DashboardId': viewParameters.DashboardId,
                'QueryString': viewParameters.QueryString,
                'IsDefault': viewParameters.IsDefault
            };
            this._makeAjaxRequest('PUT', `${this.dashboardServerApiUrl}/v4.0/dashboards/views`, data, callBackFunc, viewParameters, '_updateFilterViewsSuccess');
        }
        else {
            if (!isGuidDbrd) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidDashboardID']);
            }
            if (!isGuidView) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidViewID']);
            }
            if (this._isEmptyOrSpaces(viewParameters.QueryString)) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidQueryString']);
            }
        }
    }
    _getViewsByDashboardId(dashboardId, callBackFunc) {
        const isGuidDbrd = this._isValidGuid(dashboardId);
        if (isGuidDbrd) {
            const data = {
                'DashboardId': dashboardId
            };
            this._makeAjaxRequest('GET', `${this.dashboardServerApiUrl}/v4.0/dashboards/${dashboardId}/views`, data, callBackFunc, null, '_getViewsByDashboardIdSuccess');
        }
        else {
            if (!isGuidDbrd) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidDashboardID']);
            }
        }
    }
    _getViewByViewId(viewId, callBackFunc) {
        const isGuidView = this._isValidGuid(viewId);
        if (isGuidView) {
            const data = {
                'ViewId': viewId
            };
            this._makeAjaxRequest('GET', `${this.dashboardServerApiUrl}/v4.0/dashboards/views/${viewId}`, data, callBackFunc, null, '_getViewByViewIdSuccess');
        }
        else {
            if (!isGuidView) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidViewID']);
            }
        }
    }
    _deleteFilterView(viewId, callBackFunc) {
        const isGuidView = this._isValidGuid(viewId);
        if (isGuidView) {
            const data = {
                'ViewId': viewId
            };
            this._makeAjaxRequest('DELETE', `${this.dashboardServerApiUrl}/v4.0/dashboards/views/${viewId}`, data, callBackFunc, viewId, '_deleteFilterViewSuccess');
        }
        else {
            if (!isGuidView) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidViewID']);
            }
        }
    }
    _saveViewSuccess(result, callBackFunc, context, additionalData) {
        const that = context;
        if (result.Status) {
            const view = {
                ItemId: additionalData.ItemId,
                ViewId: result.Data,
                ViewName: additionalData.ViewName
            };
            that._updateInFilterOverviewUI(view.ViewName, result.Data);
            if (window[`${callBackFunc}`] instanceof Function) {
                window[`${callBackFunc}`].call(that, view, result.StatusMessage);
            }
            else {
                callBackFunc.call(that, view, result.StatusMessage);
            }
        }
        else {
            if (window[`${callBackFunc}`] instanceof Function) {
                window[`${callBackFunc}`].call(that, null, result.StatusMessage);
            }
            else {
                callBackFunc.call(that, null, result.StatusMessage);
            }
        }
    }
    _updateFilterViewsSuccess(result, callBackFunc, context, viewParameters) {
        const that = context;
        if (result.Status) {
            const view = {}; // Create a new object in each iteration
            view['ViewId'] = viewParameters.ViewId;
            if (window[`${callBackFunc}`] instanceof Function) {
                window[`${callBackFunc}`].call(that, view, result.StatusMessage);
            }
            else {
                callBackFunc.call(that, view, result.StatusMessage);
            }
        }
    }
    _deleteFilterViewSuccess(result, callBackFunc, context, viewId) {
        var that = context;
        if (window[`${callBackFunc}`] instanceof Function) {
            window[`${callBackFunc}`].call(that, viewId);
        }
        else {
            callBackFunc.call(that, viewId);
        }
    }
    _getViewByViewIdSuccess(result, callBackFunc, context) {
        const that = context;
        const view = {}; // Create a new object in each iteration
        if (result) {
            view['ViewId'] = result.ViewId;
            view['ViewName'] = result.ViewName;
            view['QueryString'] = result.QueryString;
        }
        if (window[`${callBackFunc}`] instanceof Function) {
            window[`${callBackFunc}`].call(that, view);
        }
        else {
            callBackFunc.call(that, view);
        }
    }
    _getViewsByDashboardIdSuccess(result, callBackFunc, context) {
        const that = context;
        if (result) {
            const viewItems = [];
            for (let x = 0; x < result.length; x++) {
                const view = {}; // Create a new object in each iteration
                view['ItemId'] = result[`${x}`].ItemId;
                view['ViewId'] = result[`${x}`].ViewId;
                view['ViewName'] = result[`${x}`].ViewName;
                view['QueryString'] = result[`${x}`].QueryString;
                viewItems.push(view); // Push the new object to the array
            }
            if (window[`${callBackFunc}`] instanceof Function) {
                window[`${callBackFunc}`].call(that, viewItems);
            }
            else {
                callBackFunc.call(that, viewItems);
            }
        }
        else {
            if (window[`${callBackFunc}`] instanceof Function) {
                window[`${callBackFunc}`].call(that);
            }
            else {
                callBackFunc.call(that);
            }
        }
    }
    _isValidGuid(id) {
        const regex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
        return regex.test(id);
    }
    _initializeDashboardContainer() {
        const embedcontainerId = this.embedOptions.embedContainerId;
        // Create new child container
        this.childContainer = document.createElement('div');
        this.childContainer.id = embedcontainerId + '_embeddedbi';
        // Destroy existing instance if present
        const existingInstance = BoldBI._gettinstance(document.getElementById(embedcontainerId), 'embeddedBoldBI');
        if (existingInstance && typeof bbEmbed !== 'undefined') {
            this.deprecated = false;
            existingInstance.destroy();
        }
        // Clear existing content and append new container
        const container = document.getElementById(embedcontainerId);
        if (container) {
            container.innerHTML = '';
            container.append(this.childContainer);
        }
        BoldBI._putinstance(container, 'embeddedBoldBI', this.storeObj);
    }
    // Customer exposed functions
    static create(options) {
        var _a, _b;
        const boldBIObj = new BoldBI();
        boldBIObj.isMultiTab = false;
        boldBIObj.parentDbrdId = '';
        boldBIObj.pinboardIds = [];
        delete window['multiTabFilterParameter'];
        if (document.addEventListener) {
            document.addEventListener('webkitfullscreenchange', function () { boldBIObj._fullscreenExitHandler(boldBIObj); }, false);
            document.addEventListener('mozfullscreenchange', function () { boldBIObj._fullscreenExitHandler(boldBIObj); }, false);
            document.addEventListener('fullscreenchange', function () { boldBIObj._fullscreenExitHandler(boldBIObj); }, false);
            document.addEventListener('MSFullscreenChange', function () { boldBIObj._fullscreenExitHandler(boldBIObj); }, false);
            window.addEventListener('resize', function () {
                if (!boldBIObj._isNullOrUndefined(bbEmbed)) {
                    boldBIObj.deprecated = false;
                    boldBIObj.resizeDashboard();
                }
                if (!boldBIObj._isEmptyOrSpaces(boldBIObj.embedOptions.pinboardName) || !boldBIObj._isNullOrUndefined(boldBIObj.embedOptions.pinboardName) && !boldBIObj._isNullOrUndefined(bbEmbed)) {
                    boldBIObj.setListMinimumHeight();
                }
            });
        }
        if (boldBIObj._validateOptions(options)) {
            boldBIObj._initializeEmbedOptions(options);
            if (boldBIObj._shouldRenderComponent()) {
                try {
                    if (boldBIObj.embedOptions.widgetList == '' || boldBIObj.embedOptions.embedContainerId) {
                        boldBIObj.childContainer = document.createElement('div');
                        boldBIObj.childContainer.id = boldBIObj.embedOptions.embedContainerId + '_embeddedbi';
                        const _biInstance = BoldBI._gettinstance(document.getElementById(boldBIObj.embedOptions.embedContainerId), 'embeddedBoldBI');
                        if (_biInstance != null || _biInstance != undefined) {
                            if (!boldBIObj._isNullOrUndefined(bbEmbed)) {
                                _biInstance.dispose();
                            }
                        }
                        document.getElementById(boldBIObj.embedOptions.embedContainerId).innerHTML = '';
                        document.getElementById(boldBIObj.embedOptions.embedContainerId).append(boldBIObj.childContainer);
                    }
                    if (boldBIObj._initializeUrls()) {
                        if (boldBIObj.embedOptions.mode === BoldBI.Mode.View &&
                            ((_b = (_a = boldBIObj.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.earlyFeedback) === true &&
                            !boldBIObj.embedOptions.enableDomainMasking) {
                            // Optional visuals overlap normal dependencies and authentication.
                            // This flag grants no access and never delays ordinary loading.
                            boldBIObj.earlyFeedbackAssets = (0, early_feedback_assets_1.beginEarlyFeedbackAssets)(boldBIObj.rootUrl, boldBIObj.embedOptions.nonce);
                        }
                        if (boldBIObj._canOptimizeViewerAssets()) {
                            boldBIObj.optimizedAssetPending = true;
                            void (0, viewer_assets_1.prepareOptimizedViewerAssets)(boldBIObj.rootUrl, boldBIObj.embedOptions.nonce);
                        }
                        if (!boldBIObj.embedOptions.width && !boldBIObj.embedOptions.height) {
                            boldBIObj._setDimensions();
                        }
                        if (!boldBIObj.IsDependencyLoaded) {
                            if (boldBIObj.embedOptions.environment == BoldBI.Environment.Cloud) {
                                if (boldBIObj._isEmptyOrSpaces(boldBIObj.cdnLink) || boldBIObj._isEmptyOrSpaces(boldBIObj.designerRootUrl)) {
                                    boldBIObj._getCloudLinks();
                                }
                            }
                            else {
                                boldBIObj._addJquerydependentFiles();
                            }
                        }
                    }
                    else {
                        boldBIObj.invalidDetail = true;
                        const retObj = Object.assign(boldBIObj);
                        boldBIObj.storeObj = retObj; // storeObj for reuse
                        return retObj;
                    }
                }
                catch (ex) {
                    if (ex.message == embeddingLocalization_1.errorMessages['CantReadNull']) {
                        alert(embeddingLocalization_1.errorMessages['InvalidEmbedContainerID']);
                        return false;
                    }
                    else {
                        boldBIObj._throwError(ex.message, boldBIObj.embedOptions.embedContainerId);
                        boldBIObj.invalidDetail = true;
                        const retObj = Object.assign(boldBIObj);
                        boldBIObj.storeObj = retObj; // storeObj for reuse
                        return retObj;
                    }
                }
            }
            else if (boldBIObj._shouldRenderIframe()) {
                try {
                    const container = document.getElementById(boldBIObj.embedOptions.embedContainerId);
                    if (container) {
                        container.innerHTML = '';
                    }
                    if (boldBIObj._initializeUrls()) {
                        if (!boldBIObj.embedOptions.width && !boldBIObj.embedOptions.height) {
                            boldBIObj._setDimensions();
                        }
                    }
                    else {
                        boldBIObj.invalidDetail = true;
                        const retObj = Object.assign(boldBIObj);
                        boldBIObj.storeObj = retObj;
                        return retObj;
                    }
                }
                catch (ex) {
                    if (ex.message == embeddingLocalization_1.errorMessages['CantReadNull']) {
                        alert(embeddingLocalization_1.errorMessages['InvalidEmbedContainerID']);
                        return false;
                    }
                    else {
                        boldBIObj._throwError(ex.message, boldBIObj.embedOptions.embedContainerId);
                        boldBIObj.invalidDetail = true;
                        const retObj = Object.assign(boldBIObj);
                        boldBIObj.storeObj = retObj;
                        return retObj;
                    }
                }
            }
            else {
                boldBIObj._throwError(embeddingLocalization_1.errorMessages['InvalidEmbedType'], boldBIObj.embedOptions.embedContainerId);
                boldBIObj.invalidDetail = true;
                const retObj = Object.assign(boldBIObj);
                boldBIObj.storeObj = retObj; // storeObj for reuse
                return retObj;
            }
            if (boldBIObj.embedOptions.widgetList == '' || boldBIObj.embedOptions.embedContainerId) {
                const ele = document.getElementById(boldBIObj.embedOptions.embedContainerId);
                if (this._hasinstance(ele, 'embeddedBoldBI')) {
                    this._removeinstance(ele, 'embeddedBoldBI');
                }
            }
            //const retObj:any = Object.assign({}, boldBIObj)
            // eslint-disable-next-line
            const retObj = Object.assign(boldBIObj);
            boldBIObj.storeObj = retObj; // storeObj for reuse
            if (boldBIObj.embedOptions.widgetList == '' || boldBIObj.embedOptions.embedContainerId) {
                const ele = document.getElementById(boldBIObj.embedOptions.embedContainerId);
                this._putinstance(ele, 'embeddedBoldBI', retObj);
            }
            return retObj;
        }
        boldBIObj._initializeEmbedOptions(options);
        boldBIObj.invalidDetail = true;
        const retObj = Object.assign(boldBIObj);
        boldBIObj.storeObj = retObj; // storeObj for reuse
        return retObj;
    }
    static getInstance(eleID) {
        BoldBI._widgetsCollection = [];
        return this._gettinstance(document.getElementById(eleID), 'embeddedBoldBI');
    }
    // eslint-disable-next-line
    Invoke(originalMethod) {
        const that = this;
        // eslint-disable-next-line
        return function (...args) {
            try {
                return originalMethod.apply(this, args);
            }
            catch (error) {
                that._throwError(error, this.embedOptions.embedContainer);
            }
        }.bind(this);
    }
    dispose() {
        this.deprecated = false;
        this.destroy();
    }
    destroy() {
        if (this.editDesignerWait) {
            clearInterval(this.editDesignerWait);
            this.editDesignerWait = null;
        }
        this._cancelOptimizedAssetWait();
        this._cancelDependencyWait();
        this.dependencyScriptCleanup.forEach(clean => clean());
        this.dependencyScriptCleanup = [];
        this.pendingDependencyScripts.clear();
        if (this.earlyFeedbackDisplay) {
            this.earlyFeedbackDisplay();
            this.earlyFeedbackDisplay = null;
        }
        if (this.earlyFeedbackProjection) {
            this.earlyFeedbackProjection.abort();
            this.earlyFeedbackProjection = null;
        }
        this._cancelEarlyAuthorization();
        this.deprecationMessage('destroy');
        const that = this;
        if (this.isMultiTab) {
            const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
            for (let i = 0; i < dashboardContainer.length; i++) {
                const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                const existingDashboardInstance = this._getDashboardInstance(embedId);
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.destroy();
                }
            }
            BoldBI._removeinstance(document.getElementById(this.embedOptions.embedContainerId), 'embeddedBoldBI');
            document.getElementById(this.embedOptions.embedContainerId).innerHTML = '';
        }
        else if (bbEmbed('.pinBoardDbrd').length > 0) {
            bbEmbed('.pinBoardDbrd').each(function () {
                const existingDashboardInstance = that._getDashboardInstance(this.id);
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.destroy();
                }
            });
            BoldBI._removeinstance(document.getElementById(this.embedOptions.embedContainerId), 'embeddedBoldBI');
            document.getElementById(this.embedOptions.embedContainerId).innerHTML = '';
        }
        else {
            if (this.isMultipleWidgetMode) {
                this._multipleWidgets("destroy");
            }
            const embedContainerId = this.embedOptions.embedContainerId;
            const existingDashboardInstance = this._getDashboardInstance();
            if (existingDashboardInstance != undefined) {
                existingDashboardInstance.destroy();
            }
            BoldBI._removeinstance(document.getElementById(embedContainerId), 'embeddedBoldBI');
            document.getElementById(embedContainerId).innerHTML = '';
        }
        if (this.embedOptions.isRemoveStyle == true) {
            document.querySelectorAll('link').forEach(function (node) {
                that.cssFiles.forEach(function (file) {
                    if (node.href.toLowerCase().indexOf(file.toLowerCase()) != -1) {
                        node.parentNode.removeChild(node);
                    }
                });
            });
        }
    }
    loadDashboardView() {
        throw new Error(embeddingLocalization_1.errorMessages['NotImplementedMethod']);
    }
    /**
     * @param {object} exportInformation - It is an object that holds "dashboardId" - Define the unique id of the dashboard if it is present within the multitab dashboard, "fileName" - Define the name of the file to be exported, "pageSize" - Define the size of the page('A3','A4','A5','Letter'), "pageOrientation" - Define the page orientation('Landscape','Portrait'), "showAppliedFilters" - Define whether we need to export the dashboard with or without a filter.
     * @param {string} exportInformation.dashboardId - Define the unique id of the dashboard if it is present within the multitab dashboard
     * @param {string} exportInformation.fileName - Define the name of the file to be exported
     * @param {string} exportInformation.pageSize - Define the size of the page('A3','A4','A5','Letter').
     * @param {string} exportInformation.pageOrientation - Define the page orientation('Landscape','Portrait').
     * @param {boolean} exportInformation.showAppliedFilters - Define whether we need to export the dashboard with or without a filter.
     */
    exportDashboardAsPdf(exportInformation) {
        this.deprecationMessage('exportDashboardAsPdf');
        if (this.isMultiTab) {
            let dashboardId = exportInformation.dashboardId;
            dashboardId = dashboardId.replaceAll('-', '');
            const MultitabDashboardId = 'multi_' + dashboardId + '_embeddedbi';
            const dbrdInstance = this._getDashboardInstance(MultitabDashboardId);
            if (dbrdInstance != undefined) {
                dbrdInstance.exportAsPdf(exportInformation.fileName, exportInformation.pageSize, exportInformation.pageOrientation, exportInformation.showAppliedFilters);
            }
        }
        else {
            const dbrdInstance = this._getDashboardInstance();
            if (dbrdInstance != undefined) {
                if (exportInformation) {
                    dbrdInstance.exportAsPdf(exportInformation.fileName, exportInformation.pageSize, exportInformation.pageOrientation, exportInformation.showAppliedFilters);
                }
                else {
                    dbrdInstance.exportAsPdf();
                }
            }
        }
    }
    /**
     * @param {object} exportInformation -It is an object that holds "dashboardId" - Define the unique id of the dashboard if it is present within the multitab dashboard, "fileName" - Define the name of the file to be exported, "exportImageFormat" - Define the format of the image to be exported('jpg','png'and'bmp'), "resolutionDpi" - Define the resolution of the image (Integer value above 96),"showAppliedFilters" - Define whether we need to export the dashboard with or without a filter
     * @param {string} exportInformation.dashboardId - Define the unique id of the dashboard if it is present within the multitab dashboard
     * @param {string} exportInformation.fileName - Define the name of the file to be exported
     * @param {string} exportInformation.exportImageFormat - Define the format of the image to be exported('jpg','png'and'bmp').
     * @param {number} exportInformation.resolutionDpi - Define the resolution of the image (Integer value above 96).
     * @param {boolean} exportInformation.showAppliedFilters - Define whether we need to export the dashboard with or without a filter
     */
    exportDashboardAsImage(exportInformation) {
        this.deprecationMessage('exportDashboardAsImage');
        if (parseInt(exportInformation.resolutionDpi, 10) > 300) {
            exportInformation.resolutionDpi = '300';
        }
        if (this.isMultiTab) {
            let dashboardId = exportInformation.dashboardId;
            dashboardId = dashboardId.replaceAll('-', '');
            const MultitabDashboardId = 'multi_' + dashboardId + '_embeddedbi';
            const dbrdInstance = this._getDashboardInstance(MultitabDashboardId);
            if (dbrdInstance != undefined) {
                dbrdInstance.exportAsImage(exportInformation.fileName, exportInformation.exportImageFormat, exportInformation.resolutionDpi, exportInformation.showAppliedFilters);
            }
        }
        else {
            const dbrdInstance = this._getDashboardInstance();
            if (dbrdInstance != undefined) {
                if (exportInformation) {
                    dbrdInstance.exportAsImage(exportInformation.fileName, exportInformation.exportImageFormat, exportInformation.resolutionDpi, exportInformation.showAppliedFilters);
                }
                else {
                    dbrdInstance.exportAsImage();
                }
            }
        }
    }
    /**
     * @param {object} exportInformation - It is an object that holds "dashboardId" - Define the unique id of the dashboard if it is present within the multitab dashboard, "fileName" - Define the name of the file to be exported, "fileType" - Define the type of file to be exported ('xlsx','xls').
     * @param {string} exportInformation.dashboardId - Define the unique id of the dashboard if it is present within the multitab dashboard
     * @param {string} exportInformation.fileName - Define the name of the file to be exported
     * @param {string} exportInformation.fileType - Define the type of file to be exported ('xlsx','xls').
     */
    exportDashboardAsExcel(exportInformation) {
        this.deprecationMessage('exportDashboardAsExcel');
        if (this.isMultiTab) {
            let dashboardId = exportInformation.dashboardId;
            dashboardId = dashboardId.replaceAll('-', '');
            const MultitabDashboardId = 'multi_' + dashboardId + '_embeddedbi';
            const dbrdInstance = this._getDashboardInstance(MultitabDashboardId);
            if (dbrdInstance != undefined) {
                dbrdInstance.exportAsExcel(exportInformation.fileName, exportInformation.fileType);
            }
        }
        else {
            const dbrdInstance = this._getDashboardInstance();
            if (dbrdInstance != undefined) {
                if (exportInformation) {
                    dbrdInstance.exportAsExcel(exportInformation.fileName, exportInformation.fileType);
                }
                else {
                    dbrdInstance.exportAsExcel();
                }
            }
        }
    }
    /**
     * @param {object} exportInformation - It is an object that holds "dashboardId" - Define the unique id of the dashboard if it is present within the multitab dashboard or widget id present in the pinboard, "widgetName" - Define the name of the widget to be exported, "fileName" - Define the name of the file to be exported, "pageSize" - Define the size of the page('A3','A4','A5','Letter'), "pageOrientation" - Define the page orientation('Landscape','Portrait'), "showAppliedFilters" - Define whether we need to export the dashboard with or without a filter.
     * @param {string} exportInformation.dashboardId - Define the unique id of the dashboard if it is present within the multitab dashboard or widget id present in the pinboard
     * @param {string} exportInformation.widgetName - Define the name of the widget to be exported
     * @param {string} exportInformation.fileName - Define the name of the file to be exported
     * @param {string} exportInformation.pageSize - Define the size of the page('A3','A4','A5','Letter').
     * @param {string} exportInformation.pageOrientation - Define the page orientation('Landscape','Portrait').
     * @param {boolean} exportInformation.showAppliedFilters - Define whether we need to export the dashboard with or without a filter.
     */
    exportWidgetAsPdf(exportInformation) {
        this.deprecationMessage('exportWidgetAsPdf');
        const that = this;
        if (this.isMultiTab) {
            let dashboardId = exportInformation.dashboardId;
            dashboardId = dashboardId.replaceAll('-', '');
            const MultitabDashboardId = 'multi_' + dashboardId + '_embeddedbi';
            const dbrdInstance = this._getDashboardInstance(MultitabDashboardId);
            if (dbrdInstance != undefined) {
                dbrdInstance.exportWidgetAsPdf(exportInformation.widgetName, exportInformation.fileName, exportInformation.pageSize, exportInformation.pageOrientation, exportInformation.showAppliedFilters);
            }
        }
        else if (bbEmbed('.pinBoardDbrd').length > 0) {
            const length = bbEmbed('.pinBoardDbrd').length;
            for (let i = 0; i < length; i++) {
                if (that.pinboardIds[`${i}`].widgetId == exportInformation.dashboardId) {
                    const pinboardId = that.pinboardIds[`${i}`].pinboardContainerId;
                    const dbrdInstance = that._getDashboardInstance(pinboardId + '_embeddedbi');
                    if (dbrdInstance != undefined) {
                        dbrdInstance.exportWidgetAsPdf(exportInformation.widgetName, exportInformation.fileName, exportInformation.pageSize, exportInformation.pageOrientation, exportInformation.showAppliedFilters);
                    }
                }
            }
        }
        else if (this.isMultipleWidgetMode) {
            this._multipleWidgets("exportWidgetAsPdf", exportInformation.dashboardId, exportInformation.widgetName, exportInformation.fileName, exportInformation.pageSize, exportInformation.pageOrientation, exportInformation.showAppliedFilters);
        }
        else {
            const dbrdInstance = this._getDashboardInstance();
            if (dbrdInstance != undefined) {
                dbrdInstance.exportWidgetAsPdf(exportInformation.widgetName, exportInformation.fileName, exportInformation.pageSize, exportInformation.pageOrientation, exportInformation.showAppliedFilters);
            }
        }
    }
    /**
     * @param {object} exportInformation - It is an object that holds "dashboardId" - Define the unique id of the dashboard if it is present within the multitab dashboard or widget id present in the pinboard, "widgetName" - Define the name of the widget to be exported, "fileName" - Define the name of the file to be exported, "exportImageFormat" - Define the format of the image to be exported('jpg','png'and'bmp'), "resolutionDpi" - Define the resolution of the image (Integer value above 96), "showAppliedFilters" - Define whether we need to export the dashboard with or without a filter.
     * @param {string} exportInformation.dashboardId - Define the unique id of the dashboard if it is present within the multitab dashboard or widget id present in the pinboard
     * @param {string} exportInformation.widgetName - Define the name of the widget to be exported
     * @param {string} exportInformation.fileName - Define the name of the file to be exported
     * @param {string} exportInformation.exportImageFormat - Define the format of the image to be exported('jpg','png'and'bmp').
     * @param {number} exportInformation.resolutionDpi - Define the resolution of the image (Integer value above 96).
     * @param {boolean} exportInformation.showAppliedFilters - Define whether we need to export the dashboard with or without a filter.
     */
    exportWidgetAsImage(exportInformation) {
        this.deprecationMessage('exportWidgetAsImage');
        const that = this;
        if (parseInt(exportInformation.resolutionDpi, 10) > 300) {
            exportInformation.resolutionDpi = '300';
        }
        if (this.isMultiTab) {
            let dashboardId = exportInformation.dashboardId;
            dashboardId = dashboardId.replaceAll('-', '');
            const MultitabDashboardId = 'multi_' + dashboardId + '_embeddedbi';
            const dbrdInstance = this._getDashboardInstance(MultitabDashboardId);
            if (dbrdInstance != undefined) {
                dbrdInstance.exportWidgetAsImage(exportInformation.widgetName, exportInformation.fileName, exportInformation.exportImageFormat, exportInformation.resolutionDpi, exportInformation.showAppliedFilters);
            }
        }
        else if (bbEmbed('.pinBoardDbrd').length > 0) {
            const length = bbEmbed('.pinBoardDbrd').length;
            for (let i = 0; i < length; i++) {
                if (that.pinboardIds[`${i}`].widgetId == exportInformation.dashboardId) {
                    const pinboardId = that.pinboardIds[`${i}`].pinboardContainerId;
                    const dbrdInstance = that._getDashboardInstance(pinboardId + '_embeddedbi');
                    if (dbrdInstance != undefined) {
                        dbrdInstance.exportWidgetAsImage(exportInformation.widgetName, exportInformation.fileName, exportInformation.exportImageFormat, exportInformation.resolutionDpi, exportInformation.showAppliedFilters);
                    }
                }
            }
        }
        else if (this.isMultipleWidgetMode) {
            this._multipleWidgets("exportWidgetAsImage", exportInformation.dashboardId, exportInformation.widgetName, exportInformation.fileName, exportInformation.exportImageFormat, exportInformation.resolutionDpi, exportInformation.showAppliedFilters);
        }
        else {
            const dbrdInstance = this._getDashboardInstance();
            if (dbrdInstance != undefined) {
                dbrdInstance.exportWidgetAsImage(exportInformation.widgetName, exportInformation.fileName, exportInformation.exportImageFormat, exportInformation.resolutionDpi, exportInformation.showAppliedFilters);
            }
        }
    }
    /**
     * @param {object} exportInformation - It is an object that holds "dashboardId" - Define the unique id of the dashboard if it is present within the multitab dashboard or widget id present in the pinboard, "widgetName" - Define the name of the widget to be exported, "fileName" - Define the name of the file to be exported, "fileType" - Define the type of file to be exported ('xlsx','xls').
     * @param {string} exportInformation.dashboardId - Define the unique id of the dashboard if it is present within the multitab dashboard or widget id present in the pinboard
     * @param {string} exportInformation.widgetName - Define the name of the widget to be exported
     * @param {string} exportInformation.fileName - Define the name of the file to be exported
     * @param {string} exportInformation.fileType - Define the type of file to be exported ('xlsx','xls').
     */
    exportWidgetAsExcel(exportInformation) {
        this.deprecationMessage('exportWidgetAsExcel');
        const that = this;
        if (this.isMultiTab) {
            let dashboardId = exportInformation.dashboardId;
            dashboardId = dashboardId.replaceAll('-', '');
            const MultitabDashboardId = 'multi_' + dashboardId + '_embeddedbi';
            const dbrdInstance = this._getDashboardInstance(MultitabDashboardId);
            if (dbrdInstance != undefined) {
                dbrdInstance.exportWidgetAsExcel(exportInformation.widgetName, exportInformation.fileName, exportInformation.fileType);
            }
        }
        else if (bbEmbed('.pinBoardDbrd').length > 0) {
            const length = bbEmbed('.pinBoardDbrd').length;
            for (let i = 0; i < length; i++) {
                if (that.pinboardIds[`${i}`].widgetId == exportInformation.dashboardId) {
                    const pinboardId = that.pinboardIds[`${i}`].pinboardContainerId;
                    const dbrdInstance = that._getDashboardInstance(pinboardId + '_embeddedbi');
                    if (dbrdInstance != undefined) {
                        dbrdInstance.exportWidgetAsExcel(exportInformation.widgetName, exportInformation.fileName, exportInformation.fileType);
                    }
                }
            }
        }
        else if (this.isMultipleWidgetMode) {
            this._multipleWidgets("exportWidgetAsExcel", exportInformation.dashboardId, exportInformation.widgetName, exportInformation.fileName, exportInformation.fileType);
        }
        else {
            const dbrdInstance = this._getDashboardInstance();
            if (dbrdInstance != undefined) {
                dbrdInstance.exportWidgetAsExcel(exportInformation.widgetName, exportInformation.fileName, exportInformation.fileType);
            }
        }
    }
    /**
     * @param {object} exportInformation - It is an object that holds "dashboardId" - Define the unique id of the dashboard if it is present within the multitab dashboard or widget id present in the pinboard, "widgetName" - Define the name of the widget to be exported, "fileName" - Define the name of the file to be exported.
     * @param {string} exportInformation.dashboardId - Define the unique id of the dashboard if it is present within the multitab dashboard or widget id present in the pinboard
     * @param {string} exportInformation.widgetName - Define the name of the widget to be exported
     * @param {string} exportInformation.fileName - Define the name of the file to be exported
     */
    exportWidgetAsCsv(exportInformation) {
        this.deprecationMessage('exportWidgetAsCsv');
        const that = this;
        if (this.isMultiTab) {
            let dashboardId = exportInformation.dashboardId;
            dashboardId = dashboardId.replaceAll('-', '');
            const MultitabDashboardId = 'multi_' + dashboardId + '_embeddedbi';
            const dbrdInstance = this._getDashboardInstance(MultitabDashboardId);
            if (dbrdInstance != undefined) {
                dbrdInstance.exportWidgetAsCsv(exportInformation.widgetName, exportInformation.fileName);
            }
        }
        else if (bbEmbed('.pinBoardDbrd').length > 0) {
            const length = bbEmbed('.pinBoardDbrd').length;
            for (let i = 0; i < length; i++) {
                if (that.pinboardIds[`${i}`].widgetId == exportInformation.dashboardId) {
                    const pinboardId = that.pinboardIds[`${i}`].pinboardContainerId;
                    const dbrdInstance = that._getDashboardInstance(pinboardId + '_embeddedbi');
                    if (dbrdInstance != undefined) {
                        dbrdInstance.exportWidgetAsCsv(exportInformation.widgetName, exportInformation.fileName);
                    }
                }
            }
        }
        else if (this.isMultipleWidgetMode) {
            this._multipleWidgets("exportWidgetAsCsv", exportInformation.dashboardId, exportInformation.widgetName, exportInformation.fileName);
        }
        else {
            const dbrdInstance = this._getDashboardInstance();
            if (dbrdInstance != undefined) {
                dbrdInstance.exportWidgetAsCsv(exportInformation.widgetName, exportInformation.fileName);
            }
        }
    }
    updateDatasource() {
        this.deprecationMessage('updateDatasource');
        const dbrdInstance = this._getDashboardInstance();
        if (dbrdInstance != undefined) {
            dbrdInstance.modules.queryDesigner.saveQueryInfo();
        }
    }
    updateFilters(filterParameters) {
        this.deprecationMessage('updateFilters');
        const that = this;
        if (this.isMultiTab) {
            window['multiTabFilterParameter'] = filterParameters;
            const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
            for (let i = 0; i < dashboardContainer.length; i++) {
                const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                const existingDashboardInstance = this._getDashboardInstance(embedId);
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.option('filterParameters', filterParameters);
                }
            }
        }
        else if (bbEmbed('.pinBoardDbrd').length > 0) {
            bbEmbed('.pinBoardDbrd').each(function () {
                const existingDashboardInstance = that._getDashboardInstance(this.id);
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.option('filterParameters', filterParameters);
                }
            });
        }
        else if (this.isMultipleWidgetMode) {
            this._multipleWidgets("filterParameters", filterParameters);
        }
        else {
            const existingDashboardInstance = this._getDashboardInstance();
            if (existingDashboardInstance != undefined) {
                existingDashboardInstance.option('filterParameters', filterParameters);
            }
        }
    }
    applyTheme(dashboardTheme) {
        this.deprecated = false;
        this.updateDashboardTheme(dashboardTheme);
    }
    updateDashboardTheme(dashboardTheme) {
        this.deprecationMessage('updateDashboardTheme');
        if (dashboardTheme && dashboardTheme.trim() !== '') {
            const that = this;
            this.embedOptions.dashboardSettings = this.embedOptions.dashboardSettings || {};
            this.embedOptions.settings.theme = this.embedOptions.settings.theme || {};
            this.embedOptions.dashboardSettings.themeSettings = this.embedOptions.dashboardSettings.themeSettings || {};
            this.embedOptions.dashboardSettings.themeSettings.dashboard = dashboardTheme;
            this.embedOptions.settings.theme.dashboard = dashboardTheme;
            document.querySelectorAll('link').forEach(function (node) {
                if (node.href.includes('/dashboard?theme=')) {
                    node.parentNode.removeChild(node);
                }
            });
            const cssTag = document.createElement('link');
            cssTag.rel = 'stylesheet';
            if (this.embedOptions.environment == BoldBI.Environment.Enterprise) {
                cssTag.href = this.customThemeUrl + '/dashboard?theme=' + dashboardTheme;
            }
            else {
                cssTag.href = this.rootUrl + '/theme/styles/dashboard?theme=' + dashboardTheme;
            }
            if (bbEmbed('link[href="' + cssTag.href + '"]').length < 1) {
                document.head.appendChild(cssTag);
            }
            if (this.isMultiTab) {
                const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
                for (let i = 0; i < dashboardContainer.length; i++) {
                    const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                    const existingDashboardInstance = this._getDashboardInstance(embedId);
                    if (existingDashboardInstance != undefined) {
                        existingDashboardInstance.option('dashboardThemeSettings.dashboardTheme', dashboardTheme);
                    }
                }
            }
            else if (bbEmbed('.pinBoardDbrd').length > 0) {
                bbEmbed('.pinBoardDbrd').each(function () {
                    const existingDashboardInstance = that._getDashboardInstance(this.id);
                    if (existingDashboardInstance != undefined) {
                        existingDashboardInstance.option('dashboardThemeSettings.dashboardTheme', dashboardTheme);
                    }
                });
            }
            else {
                const existingDashboardInstance = this._getDashboardInstance();
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.option('dashboardThemeSettings.dashboardTheme', dashboardTheme);
                }
            }
        }
        else {
            this._throwError(embeddingLocalization_1.errorMessages['InvalidThemeName']);
        }
    }
    resizeDashboard(filterParameters) {
        this.deprecationMessage('resizeDashboard');
        const that = this;
        if (this.embedOptions.isDynamicWidth && this.embedOptions.isDynamicHeight) {
            this._onBrowserWindowResize();
        }
        if (this.isMultiTab) {
            bbEmbed('#' + that.embedOptions.embedContainerId + '_multi_tab_dashboard').css('width', bbEmbed('#' + that.embedOptions.embedContainerId).width());
            window['multiTabFilterParameter'] = filterParameters;
            const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
            for (let i = 0; i < dashboardContainer.length; i++) {
                const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                const existingDashboardInstance = this._getDashboardInstance(embedId);
                if (existingDashboardInstance != undefined) {
                    const clientFnc = window[that.embedOptions.events.onResize];
                    if (clientFnc instanceof Function) {
                        clientFnc.call(this, existingDashboardInstance);
                    }
                    if (this.embedOptions.events.onResize instanceof Function) {
                        this.embedOptions.events.onResize.call(this, existingDashboardInstance);
                    }
                    setTimeout(() => {
                        existingDashboardInstance.resizeDashboard();
                    }, 200);
                }
            }
            this._tabSelected();
        }
        else if (bbEmbed('.pinBoardDbrd').length > 0) {
            bbEmbed('.pinBoardDbrd').each(function () {
                const existingDashboardInstance = that._getDashboardInstance(this.id);
                if (existingDashboardInstance != undefined) {
                    const clientFnc = window[that.embedOptions.events.onResize];
                    if (clientFnc instanceof Function) {
                        clientFnc.call(that, existingDashboardInstance);
                    }
                    if (that.embedOptions.events.onResize instanceof Function) {
                        that.embedOptions.events.onResize.call(that, existingDashboardInstance);
                    }
                    existingDashboardInstance.resizeDashboard();
                }
            });
        }
        else if (this.isMultipleWidgetMode) {
            this._multipleWidgets("resizeDashboard");
        }
        else {
            const existingDashboardInstance = this._getDashboardInstance();
            if (existingDashboardInstance != undefined) {
                const clientFnc = window[that.embedOptions.events.onResize];
                if (clientFnc instanceof Function) {
                    clientFnc.call(this, existingDashboardInstance);
                }
                if (this.embedOptions.events.onResize instanceof Function) {
                    this.embedOptions.events.onResize.call(this, existingDashboardInstance);
                }
                setTimeout(() => {
                    existingDashboardInstance.resizeDashboard();
                }, 200);
            }
        }
    }
    /**
     * Opens the View Underlying Data dialog for the resolved widget.
     *
     * @param {object} options - Optional details that hold "widgetId" - Defines the unique id of the widget, "dashboardId" - Defines the unique id of the dashboard if it is present within the multitab dashboard.
     * @param {string} options.widgetId - Defines the unique id of the widget. This can be omitted when the method is called from widget toolbar click context or single widget embedding.
     * @param {string} options.dashboardId - Defines the unique id of the dashboard. This is optional for multitab dashboard embedding; when omitted, the SDK searches active and loaded dashboard tabs.
     * @returns {void}
     *
     * @example
     * dashboard.viewer.showViewDataDialog();
     * dashboard.viewer.showViewDataDialog({ widgetId: 'widget-guid' });
     * dashboard.viewer.showViewDataDialog({ dashboardId: 'dashboard-guid', widgetId: 'widget-guid' });
     */
    showViewDataDialog(options) {
        const viewDataInfo = this._resolveViewDataDialogInfo(options || {});
        const dbrdInstance = viewDataInfo.dashboardInstance;
        const widgetItem = viewDataInfo.widgetItem;
        if (dbrdInstance == null || widgetItem == null) {
            throw new Error(embeddingLocalization_1.errorMessages['ViewDataWidgetNotFound']);
        }
        if (this.isMultiTab && viewDataInfo.tabIndex !== undefined && !viewDataInfo.isActiveTab) {
            this._activateViewDataDashboardTab(viewDataInfo.tabIndex);
            setTimeout(() => {
                this._openViewDataDialog(dbrdInstance, widgetItem);
            }, 100);
            this.viewDataWidgetContext = null;
            return;
        }
        this._openViewDataDialog(dbrdInstance, widgetItem);
        this.viewDataWidgetContext = null;
    }
    // Opens the internal designer view data dialog after the dashboard and widget instances are resolved.
    _openViewDataDialog(dbrdInstance, widgetItem) {
        if (dbrdInstance.modules == null ||
            dbrdInstance.modules.viewDataDialog == null ||
            !(dbrdInstance.modules.viewDataDialog.showViewDataPopup instanceof Function)) {
            throw new Error(embeddingLocalization_1.errorMessages['ViewDataDialogNotAvailable']);
        }
        const widgetType = String(widgetItem.Type || widgetItem.type || '');
        const isNotChartWidget = widgetType.toLowerCase() !== 'chart';
        dbrdInstance.modules.viewDataDialog.showViewDataPopup(widgetItem, false, null, isNotChartWidget, true);
    }
    // Routes the lookup to the correct embedding mode before opening the dialog.
    _resolveViewDataDialogInfo(options) {
        const widgetId = this._getViewDataWidgetId(options);
        if (this.isMultiTab) {
            return this._resolveMultitabViewDataInfo(options.dashboardId, widgetId);
        }
        if (this.isMultipleWidgetMode) {
            return this._resolveMultipleWidgetViewDataInfo(widgetId);
        }
        const dbrdInstance = this._getDashboardInstance();
        if (dbrdInstance == null) {
            throw new Error(embeddingLocalization_1.errorMessages['ViewDataInstanceNotAvailable']);
        }
        return this._resolveViewDataInfoFromInstance(dbrdInstance, widgetId);
    }
    // Gets widget id from method options or from the current widget toolbar click event context.
    _getViewDataWidgetId(options) {
        var _a;
        if (options != null && !this._isEmptyOrSpaces(options.widgetId)) {
            return options.widgetId;
        }
        const context = this.viewDataWidgetContext;
        const widgetJson = ((_a = context === null || context === void 0 ? void 0 : context.widgetInformation) === null || _a === void 0 ? void 0 : _a.widgetJson) || (context === null || context === void 0 ? void 0 : context.widgetJson);
        const contextWidgetId = (widgetJson === null || widgetJson === void 0 ? void 0 : widgetJson.UniqueId) || (context === null || context === void 0 ? void 0 : context.widgetId) || (context === null || context === void 0 ? void 0 : context.dataWidgetId) || '';
        return contextWidgetId;
    }
    // Resolves a widget from one dashboard instance; if only one widget exists, widget id can be omitted.
    _resolveViewDataInfoFromInstance(dbrdInstance, widgetId) {
        const widgets = this._getViewDataWidgets(dbrdInstance);
        if (widgets == null) {
            throw new Error(embeddingLocalization_1.errorMessages['ViewDataInstanceNotAvailable']);
        }
        if (this._isEmptyOrSpaces(widgetId)) {
            if (widgets.length === 1) {
                return { dashboardInstance: dbrdInstance, widgetItem: widgets[0] };
            }
            throw new Error(embeddingLocalization_1.errorMessages['InvalidViewDataWidgetID']);
        }
        const widgetItem = this._getViewDataWidgetInstanceFromList(widgets, widgetId);
        if (widgetItem == null) {
            throw new Error(embeddingLocalization_1.errorMessages['ViewDataWidgetNotFound']);
        }
        return { dashboardInstance: dbrdInstance, widgetItem: widgetItem };
    }
    // Resolves the matching widget instance from multiple-widget embedding.
    _resolveMultipleWidgetViewDataInfo(widgetId) {
        var _a;
        const existingDashboardInstance = this._getDashboardInstance();
        const multipleWidgetInstance = (_a = existingDashboardInstance === null || existingDashboardInstance === void 0 ? void 0 : existingDashboardInstance.loadMultipleWidget) === null || _a === void 0 ? void 0 : _a.multipleWidgetInstanceCollection;
        if (multipleWidgetInstance == null) {
            throw new Error(embeddingLocalization_1.errorMessages['ViewDataInstanceNotAvailable']);
        }
        if (this._isEmptyOrSpaces(widgetId)) {
            if (multipleWidgetInstance.length === 1) {
                return this._resolveViewDataInfoFromInstance(multipleWidgetInstance[0].currentInstance, widgetId);
            }
            throw new Error(embeddingLocalization_1.errorMessages['InvalidViewDataWidgetID']);
        }
        for (let index = 0; index < multipleWidgetInstance.length; index++) {
            const currentInstance = multipleWidgetInstance[Number(index)].currentInstance;
            const widgets = this._getViewDataWidgets(currentInstance);
            const widgetItem = this._getViewDataWidgetInstanceFromList(widgets, widgetId);
            if (widgetItem != null) {
                return { dashboardInstance: currentInstance, widgetItem: widgetItem };
            }
        }
        throw new Error(embeddingLocalization_1.errorMessages['ViewDataWidgetNotFound']);
    }
    // Resolves the widget from multitab embedding and returns tab details so inactive tabs can be activated first.
    _resolveMultitabViewDataInfo(dashboardId, widgetId) {
        if (!this._isEmptyOrSpaces(dashboardId)) {
            const formattedDashboardId = dashboardId.replaceAll('-', '');
            const tabInfo = this._getMultitabDashboardTabInfo('multi_' + formattedDashboardId + '_embeddedbi');
            if (tabInfo == null) {
                throw new Error(embeddingLocalization_1.errorMessages['InvalidDashboardID']);
            }
            const dbrdInstance = tabInfo.dashboardInstance;
            if (dbrdInstance == null) {
                throw new Error(embeddingLocalization_1.errorMessages['ViewDataDashboardInstanceNotLoaded']);
            }
            const viewDataInfo = this._resolveViewDataInfoFromInstance(dbrdInstance, widgetId);
            viewDataInfo.tabIndex = tabInfo.tabIndex;
            viewDataInfo.isActiveTab = tabInfo.isActiveTab;
            return viewDataInfo;
        }
        const activeDashboardInstance = window.bbEmbed('.e-content .e-active').find('.bbembed-multitab-dbrd').data('BoldBIDashboardDesigner');
        if (activeDashboardInstance != null) {
            try {
                const activeInfo = this._resolveViewDataInfoFromInstance(activeDashboardInstance, widgetId);
                activeInfo.isActiveTab = true;
                return activeInfo;
            }
            catch (error) {
                if (this._isEmptyOrSpaces(widgetId)) {
                    throw error;
                }
            }
        }
        const dashboardContainer = window.bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
        let hasUnloadedDashboard = false;
        for (let index = 0; index < dashboardContainer.length; index++) {
            const embedId = window.bbEmbed(dashboardContainer[Number(index)]).attr('id');
            const dbrdInstance = this._getDashboardInstance(embedId);
            if (dbrdInstance == null) {
                hasUnloadedDashboard = true;
                continue;
            }
            const widgets = this._getViewDataWidgets(dbrdInstance);
            const widgetItem = this._getViewDataWidgetInstanceFromList(widgets, widgetId);
            if (widgetItem != null) {
                return {
                    dashboardInstance: dbrdInstance,
                    widgetItem: widgetItem,
                    tabIndex: index,
                    isActiveTab: this._isActiveMultitabDashboard(embedId)
                };
            }
        }
        throw new Error(hasUnloadedDashboard ? embeddingLocalization_1.errorMessages['ViewDataDashboardInstanceNotLoaded'] : embeddingLocalization_1.errorMessages['ViewDataWidgetNotFound']);
    }
    // Finds the multitab child dashboard container, rendered instance, tab index, and active state.
    _getMultitabDashboardTabInfo(embedId) {
        const dashboardContainer = window.bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
        for (let index = 0; index < dashboardContainer.length; index++) {
            if (window.bbEmbed(dashboardContainer[Number(index)]).attr('id') === embedId) {
                return {
                    dashboardInstance: this._getDashboardInstance(embedId),
                    tabIndex: index,
                    isActiveTab: this._isActiveMultitabDashboard(embedId)
                };
            }
        }
        return null;
    }
    // Checks whether the provided multitab child dashboard is currently active.
    _isActiveMultitabDashboard(embedId) {
        return window.bbEmbed('.e-content .e-active').find('#' + embedId).length > 0;
    }
    // Activates the target multitab dashboard before opening the dialog to avoid inactive-tab layout issues.
    _activateViewDataDashboardTab(tabIndex) {
        var _a, _b;
        const containerName = this.embedOptions.embedContainerId + '_multi_tab_dashboard';
        const tabObj = ((_b = (_a = window.bbEmbed('#' + containerName)[0]) === null || _a === void 0 ? void 0 : _a.ej2_instances) === null || _b === void 0 ? void 0 : _b[0]) || tabInstance;
        if (tabObj != null && tabObj.select instanceof Function) {
            tabObj.select(tabIndex);
            return;
        }
        window.bbEmbed('#' + containerName + ' .e-toolbar-item').eq(tabIndex).trigger('click');
    }
    // Reads rendered widgets from the dashboard instance using the existing widget helper.
    _getViewDataWidgets(dbrdInstance) {
        if (dbrdInstance == null ||
            dbrdInstance.modules == null ||
            dbrdInstance.modules.widgetHelper == null ||
            !(dbrdInstance.modules.widgetHelper.getAllWidgets instanceof Function)) {
            return null;
        }
        return dbrdInstance.modules.widgetHelper.getAllWidgets();
    }
    // Matches the requested widget by widget JSON UniqueId, not by title, because titles can be duplicated.
    _getViewDataWidgetInstanceFromList(widgets, widgetId) {
        var _a;
        if (widgets == null || this._isEmptyOrSpaces(widgetId)) {
            return null;
        }
        for (let index = 0; index < widgets.length; index++) {
            const widgetItem = widgets[Number(index)];
            if ((widgetItem === null || widgetItem === void 0 ? void 0 : widgetItem.getJson) instanceof Function && ((_a = widgetItem.getJson()) === null || _a === void 0 ? void 0 : _a.UniqueId) === widgetId) {
                return widgetItem;
            }
        }
        return null;
    }
    deprecationMessage(methodName) {
        if (this.deprecated) {
            (0, sdk_deprecation_utils_1.deprecatedMethod)(methodName);
        }
        this.deprecated = true;
    }
    refreshDashboard() {
        this.deprecationMessage('refreshDashboard');
        const that = this;
        if (this.isMultiTab) {
            const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
            for (let i = 0; i < dashboardContainer.length; i++) {
                const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                const existingDashboardInstance = this._getDashboardInstance(embedId);
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.updateDashboard();
                }
            }
        }
        else if (bbEmbed('.pinBoardDbrd').length > 0) {
            bbEmbed('.pinBoardDbrd').each(function () {
                const existingDashboardInstance = that._getDashboardInstance(this.id);
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.updateDashboard();
                }
            });
        }
        else if (this.isMultipleWidgetMode) {
            this._multipleWidgets("updateDashboard");
        }
        else {
            const existingDashboardInstance = this._getDashboardInstance();
            if (existingDashboardInstance != undefined) {
                existingDashboardInstance.updateDashboard();
            }
        }
    }
    clearAllFilter() {
        this.deprecationMessage('clearAllFilter');
        if (this.isMultiTab) {
            const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
            for (let i = 0; i < dashboardContainer.length; i++) {
                const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                const existingDashboardInstance = this._getDashboardInstance(embedId);
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.clearAllFilters();
                }
            }
        }
        else if (this.isMultipleWidgetMode) {
            this._multipleWidgets("clearAllFilters");
        }
        else {
            const existingDashboardInstance = this._getDashboardInstance();
            if (existingDashboardInstance != undefined) {
                existingDashboardInstance.clearAllFilters();
            }
        }
    }
    hidePopup() {
        if (this.isMultiTab) {
            const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
            for (let i = 0; i < dashboardContainer.length; i++) {
                const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                const existingDashboardInstance = this._getDashboardInstance(embedId);
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.hideAllPopupsForDashboard();
                }
            }
        }
        else {
            const dbrdInstance = this._getDashboardInstance();
            if (dbrdInstance != undefined) {
                dbrdInstance.hideAllPopupsForDashboard();
            }
        }
    }
    hideLoader() {
        this.deprecated = false;
        this.hideWaitingIndicator();
    }
    hideWaitingIndicator() {
        this.deprecationMessage('hideWaitingIndicator');
        if (this.isMultiTab) {
            const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
            for (let i = 0; i < dashboardContainer.length; i++) {
                const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                const waitingPopupInstance = bbEmbed('#' + embedId + '_designAreaContainer').data('BoldBIDashboardWaitingPopup');
                if (waitingPopupInstance !== null && waitingPopupInstance !== undefined) {
                    waitingPopupInstance.destroy();
                }
            }
        }
        else {
            const waitingPopupInstance = bbEmbed('.bbi-dashboarddesigner-designAreaContainer').data('BoldBIDashboardWaitingPopup');
            if (waitingPopupInstance !== null && waitingPopupInstance !== undefined) {
                waitingPopupInstance.destroy();
            }
        }
    }
    getWidgetData(widgetName, clientFnc, dashboardId) {
        this.deprecationMessage('getWidgetData');
        let widgetValue;
        if (this.isMultiTab) {
            const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
            for (let i = 0; i < dashboardContainer.length; i++) {
                if (bbEmbed(dashboardContainer[`${i}`]).attr('id').includes(dashboardId.toString().replaceAll('-', '')) > 0) {
                    const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                    const dbrdInstance = this._getDashboardInstance(embedId);
                    if (dbrdInstance != undefined) {
                        widgetValue = dbrdInstance.getWidgetData(widgetName, clientFnc);
                        if (widgetValue.toLowerCase().includes('widget') > 0) {
                            if (window[`${clientFnc}`] instanceof Function) {
                                window[`${clientFnc}`].call(this, widgetValue);
                            }
                            else {
                                clientFnc.call(this, widgetValue);
                            }
                        }
                    }
                    break;
                }
            }
        }
        else {
            const dbrdInstance = this._getDashboardInstance();
            if (dbrdInstance != undefined) {
                widgetValue = dbrdInstance.getWidgetData(widgetName, clientFnc);
                if (widgetValue.toLowerCase().includes('widget') > 0) {
                    if (window[`${clientFnc}`] instanceof Function) {
                        window[`${clientFnc}`].call(this, widgetValue);
                    }
                    else {
                        clientFnc.call(this, widgetValue);
                    }
                }
            }
        }
    }
    getWidgetDataWithFilters(widgetName, dashboardId, filter, clientFnc) {
        let responseData;
        const data = JSON.stringify({
            'dashboardId': dashboardId, 'widgetName': widgetName, 'filter': filter
        });
        if (this._isEmptyOrSpaces(dashboardId)) {
            responseData = {
                'status': false, 'message': embeddingLocalization_1.errorMessages['InvalidDashboardID'], 'request': data
            };
            return responseData;
        }
        if (this._isEmptyOrSpaces(widgetName)) {
            responseData = {
                'status': false, 'message': embeddingLocalization_1.errorMessages['InvalidWidgetName'], 'request': data
            };
            return responseData;
        }
        const thatIns = this;
        var token = this._validatetoken(thatIns.accessToken);
        bbEmbed.ajax({
            type: 'POST',
            url: this.designerRootUrl + '/v1.0/design/loadwidgetdata',
            data: data,
            contentType: 'application/json; charset=utf-8',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('Authorization', token);
                xhr.setRequestHeader('Caller', thatIns.dashboardServerApiUrl);
            },
            success: function (result) {
                if (result.Status) {
                    responseData = {
                        'status': result.Status, 'data': result.Data, 'message': result.Message, 'request': data
                    };
                }
                else {
                    responseData = {
                        'status': result.Status, 'message': result.Message, 'request': data
                    };
                }
                clientFnc.call(thatIns, responseData);
            },
            error: function (request, message) {
                responseData = {
                    'status': false, 'message': message, 'request': request
                };
                clientFnc.call(thatIns, responseData);
            }
        });
        responseData = {
            'status': true, 'message': embeddingLocalization_1.errorMessages['InitFetch'], 'request': data
        };
        return responseData;
    }
    fetchCategories(clientFnc, containerId) {
        this.deprecated = false;
        this.getDashboardCategories(clientFnc, containerId);
    }
    /**
     * @param {string} clientFnc - It denotes the method name to be defined
     * @param {string} containerId - This should be the container id where you want to embed the dashboard
     */
    getDashboardCategories(clientFnc, containerId) {
        this.deprecationMessage('getDashboardCategories');
        const dbrdInstance = (this._isNullOrUndefined(containerId) || this._isEmptyOrSpaces(containerId)) ? this._getDashboardInstance() : this._getDashboardInstance(containerId + '_embeddedbi');
        if (dbrdInstance != undefined) {
            const widgetValue = dbrdInstance.GetDashboardCategories(clientFnc);
            if (window[`${clientFnc}`] instanceof Function) {
                window[`${clientFnc}`].call(this, widgetValue);
            }
            else {
                clientFnc.call(this, widgetValue);
            }
        }
    }
    createCategory(categoryName, categoryDescription, clientFnc, containerId) {
        this.deprecated = false;
        this.createDashboardCategory(categoryName, categoryDescription, clientFnc, containerId);
    }
    /**
     * @param {string} categoryName - Define new category name want to create .
     * @param {string} categoryDescription - Define the description of new category name .
     * @param {string} clientFnc - It denotes the method name to be defined
     * @param {string} containerId - This should be the container id where you want to embed the dashboard
     */
    createDashboardCategory(categoryName, categoryDescription, clientFnc, containerId) {
        this.deprecationMessage('createDashboardCategory');
        const dbrdInstance = (this._isNullOrUndefined(containerId) || this._isEmptyOrSpaces(containerId)) ? this._getDashboardInstance() : this._getDashboardInstance(containerId + '_embeddedbi');
        if (dbrdInstance != undefined) {
            const widgetValue = dbrdInstance.CreateDashboardCategory(categoryName, categoryDescription, clientFnc);
            if (window[`${clientFnc}`] instanceof Function) {
                window[`${clientFnc}`].call(this, widgetValue);
            }
            else {
                clientFnc.call(this, widgetValue);
            }
        }
    }
    /**
     * @param {string} publishModel - Define the information about publish dashboard
     * @param {string} containerId - This should be the container id where you want to embed the dashboard
     */
    saveDashboard(publishModel, containerId) {
        this.deprecationMessage('saveDashboard');
        const dbrdInstance = (this._isNullOrUndefined(containerId) || this._isEmptyOrSpaces(containerId)) ? this._getDashboardInstance() : this._getDashboardInstance(containerId + '_embeddedbi');
        if (dbrdInstance != undefined) {
            dbrdInstance.model.serverSettings.enableMarkAsPublic = publishModel.isPublic ? publishModel.isPublic : false;
            dbrdInstance.saveDashboardToServer(publishModel);
        }
    }
    getWidgetInstance(eleID) {
        this.deprecationMessage('getWidgetInstance');
        const widgetBIObjvalue = new widgetBI();
        widgetBIObjvalue.containerID = this.embedOptions.embedContainerId;
        this._widgetsCollection[this._widgetsCollection.length] = eleID;
        const returnValue = Object.assign(widgetBIObjvalue);
        widgetBIObjvalue.widgetCollection = this._widgetsCollection;
        if (!BoldBI._hasinstance(document.getElementById(this.embedOptions.embedContainerId), 'embeddedBoldBIWidget_' + eleID)) {
            BoldBI._putinstance(document.getElementById(this.embedOptions.embedContainerId), 'embeddedBoldBIWidget_' + eleID, returnValue);
        }
        return returnValue;
    }
    /**
     * @param {string} containerId - This should be the container id where you want to embed the dashboard
     */
    updateWidgetFilters(containerId) {
        this.deprecationMessage('updateWidgetFilters');
        const that = this;
        const filters = this._getWidgetFilterInfo();
        if (this.isMultiTab) {
            const dashboardContainer = bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
            for (let i = 0; i < dashboardContainer.length; i++) {
                const embedId = bbEmbed(dashboardContainer[`${i}`]).attr('id');
                const existingDashboardInstance = this._getDashboardInstance(embedId);
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.option('widgets', filters);
                }
            }
        }
        else if (bbEmbed('.pinBoardDbrd').length > 0) {
            bbEmbed('.pinBoardDbrd').each(function () {
                const existingDashboardInstance = that._getDashboardInstance(this.id);
                if (existingDashboardInstance != undefined) {
                    existingDashboardInstance.option('widgets', filters);
                }
            });
        }
        else if (this.isMultipleWidgetMode) {
            this._multipleWidgets("widgets", filters);
        }
        else {
            const dbrdInstance = (this._isNullOrUndefined(containerId) || this._isEmptyOrSpaces(containerId)) ? this._getDashboardInstance() : this._getDashboardInstance(containerId + '_embeddedbi');
            if (dbrdInstance != undefined) {
                dbrdInstance.option('widgets', filters);
            }
        }
    }
    // Internal functions. Will not be accessible outside of this scope.
    // The shallow options merge replaces the default authorizationServer object, so a host that supplies only
    // `{ data }` would leave `url` undefined. Authorization selection compares `url` with '' (for example
    // `url != ''`), so undefined chose the URL flow and posted to "undefined", reported as "server Not Found".
    // Restore the documented defaults for any member the host omitted (undefined or null).
    _normalizeAuthorizationServer() {
        const supplied = this.embedOptions.authorizationServer;
        // Fill the host's own object in place (as before, embedOptions keeps the host's reference), so a host that later
        // sets `url` or `headers` on that object still reaches the SDK. Supplied members, including `data`, are untouched.
        const authorizationServer = supplied && typeof supplied === 'object' ? supplied : {};
        if (authorizationServer.url === undefined || authorizationServer.url === null) {
            authorizationServer.url = '';
        }
        if (authorizationServer.data === undefined || authorizationServer.data === null) {
            authorizationServer.data = '';
        }
        if (!authorizationServer.headers || typeof authorizationServer.headers !== 'object') {
            authorizationServer.headers = {};
        }
        if (authorizationServer.authorizionComplete === undefined || authorizationServer.authorizionComplete === null) {
            authorizationServer.authorizionComplete = '';
        }
        this.embedOptions.authorizationServer = authorizationServer;
    }
    _initializeEmbedOptions(options) {
        var _a, _b, _c, _d, _e;
        (0, sdk_deprecation_utils_1.checkDeprecatedEmbedOptions)(options);
        this.embedOptions = Object.assign(this.embedOptions, options);
        this.embedOptions = (0, sdk_deprecation_utils_1.migrateDeprecatedEventKeys)(this.embedOptions);
        this._normalizeAuthorizationServer();
        if (((_b = (_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.earlyFeedback) === undefined ||
            ((_d = (_c = this.embedOptions.settings) === null || _c === void 0 ? void 0 : _c.viewer) === null || _d === void 0 ? void 0 : _d.bundleOptimization) === undefined) {
            // The shared early-feedback and selective-resource paths default on only
            // for their common Enterprise component host. Their narrower runtime
            // eligibility checks still retain legacy delivery for public, multitab,
            // widget-only and other unsupported modes, and a dashboard whose early
            // layout names an unsupported widget type falls back to legacy bundles.
            // Explicit false is preserved.
            const enabled = this.embedOptions.mode === BoldBI.Mode.View &&
                this.embedOptions.environment === BoldBI.Environment.Enterprise &&
                !this.embedOptions.enableDomainMasking && this._shouldRenderComponent();
            const viewer = (_e = this.embedOptions.settings) === null || _e === void 0 ? void 0 : _e.viewer;
            this.embedOptions.settings = Object.assign(Object.assign({}, this.embedOptions.settings), { viewer: Object.assign(Object.assign({}, viewer), { earlyFeedback: (viewer === null || viewer === void 0 ? void 0 : viewer.earlyFeedback) === undefined ? enabled : viewer.earlyFeedback, bundleOptimization: (viewer === null || viewer === void 0 ? void 0 : viewer.bundleOptimization) === undefined ? enabled : viewer.bundleOptimization }) });
        }
    }
    _setDimensions() {
        // Get DOM elements
        const embedContainer = document.getElementById(this.embedOptions.embedContainerId);
        // Check if the width and height value are set in DOM element via inline styles
        if (embedContainer.style.width && embedContainer.style.height) {
            this.embedOptions.width = embedContainer.style.width;
            this.embedOptions.height = embedContainer.style.height;
        }
        // Set width and height based on parent container dimensions
        else {
            const parentContainer = embedContainer.parentNode;
            this.embedOptions.width = `${(parentContainer === null || parentContainer === void 0 ? void 0 : parentContainer.clientWidth) || window.innerWidth}px`;
            this.embedOptions.height = `${(parentContainer === null || parentContainer === void 0 ? void 0 : parentContainer.clientHeight) || window.innerHeight}px`;
            Object.assign(this.embedOptions, { isDynamicWidth: true, isDynamicHeight: true });
        }
    }
    _onBrowserWindowResize() {
        if (this.embedOptions.isDynamicWidth && this.embedOptions.isDynamicHeight) {
            const embedContainer = document.getElementById(this.embedOptions.embedContainerId);
            const parentContainer = embedContainer.parentNode;
            embedContainer.style.width = `${(parentContainer === null || parentContainer === void 0 ? void 0 : parentContainer.clientWidth) || window.innerWidth}px`;
            embedContainer.style.height = `${(parentContainer === null || parentContainer === void 0 ? void 0 : parentContainer.clientHeight) || window.innerHeight}px`;
        }
    }
    _loadCloudDepedentFiles(responseInfo) {
        const responseData = responseInfo.Data;
        this.cdnLink = responseData.CdnUrl;
        this.designerRootUrl = responseData.DesignerServerUrl;
        this._addJquerydependentFiles();
    }
    _handleEnvironmentError(arg) {
        if (arg.type == 'error') {
            this._throwError(embeddingLocalization_1.errorMessages['EnvironmentMemberError']);
            this.invalidDetail = true;
        }
    }
    _getCloudLinks() {
        if (this._isEmptyOrSpaces(this.embedOptions.cloudCdnTimeStamp)) {
            this._xhrRequestHelper('Get', this.dashboardServerApiUrl + '/system-settings/get-url', {}, {}, this._loadCloudDepedentFiles);
        }
        else {
            this.cdnLink = `https://cdn.boldbi.com/ds/${this.embedOptions.cloudCdnTimeStamp}/cdn`;
            this.designerRootUrl = 'https://data.boldbi.com';
            this._addJquerydependentFiles();
        }
    }
    _loadDepedentFiles() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
        if (!this.optimizedAssetAttempted && this._canOptimizeViewerAssets()) {
            this._startOptimizedViewerBootstrap();
            return;
        }
        // An embed that needs the full bundle (designer, data source, connection, saved view, pinboard, multi-tab, ...)
        // opened after a lightweight viewer on the same page, for example a dropdown switch without a page reload, adds
        // the full bundle on top of the lightweight resources instead of failing; readiness then waits for it.
        this.fullBundleOverSelective = !this.optimizedAssetsActive && (0, viewer_assets_1.selectiveViewerAssetsActive)();
        if (!this.optimizedAssetsActive && !this.fullBundleOverSelective) {
            try {
                (0, viewer_assets_1.reserveLegacyViewerAssets)();
            }
            catch (_) {
                this.invalidDetail = true;
                this.failedDependencyScript = true;
                this._cancelDependencyWait();
                this._throwError('This page contains incompatible dashboard resources. Reload using one asset mode.', this.embedOptions.embedContainerId);
                return;
            }
        }
        const dashboardSettings = (_b = (_a = this.embedOptions) === null || _a === void 0 ? void 0 : _a.dashboardSettings) === null || _b === void 0 ? void 0 : _b.themeSettings;
        const globalSettings = (_d = (_c = this.embedOptions) === null || _c === void 0 ? void 0 : _c.settings) === null || _d === void 0 ? void 0 : _d.theme;
        const isLocalTheme = this._resolveThemeBoolean(globalSettings === null || globalSettings === void 0 ? void 0 : globalSettings.localTheme, dashboardSettings === null || dashboardSettings === void 0 ? void 0 : dashboardSettings.isLocalTheme);
        const dashboardTheme = this._resolveThemeString(globalSettings === null || globalSettings === void 0 ? void 0 : globalSettings.dashboard, dashboardSettings === null || dashboardSettings === void 0 ? void 0 : dashboardSettings.dashboard);
        const applicationTheme = this._resolveThemeString(globalSettings === null || globalSettings === void 0 ? void 0 : globalSettings.application, dashboardSettings === null || dashboardSettings === void 0 ? void 0 : dashboardSettings.application);
        if (!isLocalTheme && dashboardTheme !== '') {
            this._addedDependentFiles(this, this.dashboardThemeCssFiles, true);
        }
        else if (!isLocalTheme && applicationTheme !== '') {
            this._addedDependentFiles(this, this.applicationThemeCssFiles, true);
        }
        else if (!dashboardSettings || !globalSettings) {
            this._addedDependentFiles(this, this.applicationThemeCssFiles, true);
        }
        if (this.embedOptions.mode == BoldBI.Mode.Design || this.embedOptions.mode == BoldBI.Mode.DataSource || this.embedOptions.mode == BoldBI.Mode.Connection) {
            this._addedDependentFiles(this, this.designerScriptFiles, false);
        }
        else {
            this._addedDependentFiles(this, this.optimizedAssetsActive ? ['designerlocalization.js'] : this.viewerScriptFiles, false);
        }
        const fontFamilyValue = this._resolveThemeString((_g = (_f = (_e = this.embedOptions) === null || _e === void 0 ? void 0 : _e.settings) === null || _f === void 0 ? void 0 : _f.theme) === null || _g === void 0 ? void 0 : _g.fontFamily, (_h = this.embedOptions.dashboardSettings) === null || _h === void 0 ? void 0 : _h.fontFamily);
        if (fontFamilyValue !== '') {
            this._addedDependentFiles(this, this.fontFamilyCssFiles, true);
        }
        if (this.embedOptions.pinboardName != '') {
            this._addedDependentFiles(this, this.pinBoardScriptFiles, false);
        }
        if (this.embedOptions.mode != BoldBI.Mode.AIAssistant && (((_j = this.embedOptions.embedAiAssistant) === null || _j === void 0 ? void 0 : _j.enabled) || ((_l = (_k = this.embedOptions.settings) === null || _k === void 0 ? void 0 : _k.aiAssistant) === null || _l === void 0 ? void 0 : _l.enabled))) {
            // AI Agent / "Ask about your data" panels render in every mode (including the viewer shown after publish).
            this._addedDependentFiles(this, this.AICssFiles, true);
        }
        if (this.embedOptions.mode == BoldBI.Mode.AIAssistant) {
            this._addedDependentFiles(this, this.AICssFiles, true);
            this._addedDependentFiles(this, this.AIScriptFiles, false);
            this._addedDependentFiles(this, this.applicationThemeCssFiles, true);
        }
        this._addedDependentFiles(this, this.optimizedAssetsActive ? ['font-server.min.css'] : this.cssFiles, true);
        if (this._isDashboardCommentEnabled()) {
            this._addedDependentFiles(this, this.dashboardCommentScriptFiles, false);
        }
        if (this.embedOptions.pinboardName != '') {
            this._addedDependentFiles(this, this.pinboardCssFiles, true);
        }
        if (this.embedOptions.mode == BoldBI.Mode.Design || this.embedOptions.mode == BoldBI.Mode.DataSource || this.embedOptions.mode == BoldBI.Mode.Connection) {
            this._addedDependentFiles(this, this.designerCssFiles, true);
        }
        const bingMapValue = this.bingMapRequired;
        if (bingMapValue) {
            this._loadBingmapDependentFiles();
        }
        if (this.embedOptions.settings.azureMapRequired) {
            this._loadAzureMapDependentFiles();
        }
        if (this.embedOptions.mode != BoldBI.Mode.AIAssistant && !this.optimizedAssetsActive) {
            this._loadDependentDesignerFiles(this);
        }
    }
    /**
     * Reads the filters the page supplied for the AI features. They may be given at the top level of the embed
     * options or under settings.aiAssistant (or embedAiAssistant), in any letter case. The Bold BI server combines
     * them with the filters in the signed embed token and never lets them widen what the token allows.
     */
    _getAiEmbedFilters() {
        var _a;
        const pick = (source, names) => {
            if (!source) {
                return [];
            }
            for (const key of Object.keys(source)) {
                if (names.indexOf(key.toLowerCase()) >= 0 && Array.isArray(source[`${key}`])) {
                    return source[`${key}`];
                }
            }
            return [];
        };
        const sources = [(_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.aiAssistant, this.embedOptions.settings, this.embedOptions.embedAiAssistant, this.embedOptions];
        let dataSourceFilters = [];
        let dashboardParameters = [];
        for (const source of sources) {
            if (dataSourceFilters.length === 0) {
                dataSourceFilters = pick(source, ['datasourcefilters']);
            }
            if (dashboardParameters.length === 0) {
                dashboardParameters = pick(source, ['dashboardparameters']);
            }
        }
        if (dataSourceFilters.length === 0 && dashboardParameters.length === 0) {
            return null;
        }
        return { dataSourceFilters: dataSourceFilters, dashboardParameters: dashboardParameters };
    }
    _loadBingmapDependentFiles() {
        const scriptTag = document.createElement('script');
        if (this.embedOptions.nonce) {
            scriptTag.nonce = this.embedOptions.nonce;
        }
        scriptTag.src = 'https://www.bing.com/api/maps/mapcontrol';
        scriptTag.async = true;
        document.head.appendChild(scriptTag);
    }
    _loadAzureMapDependentFiles() {
        const cssTag = document.createElement('link');
        cssTag.rel = 'stylesheet';
        cssTag.href = 'https://atlas.microsoft.com/sdk/javascript/mapcontrol/3/atlas.min.css';
        document.head.appendChild(cssTag);
        const scriptTag = document.createElement('script');
        if (this.embedOptions.nonce) {
            scriptTag.nonce = this.embedOptions.nonce;
        }
        scriptTag.type = 'text/javascript';
        scriptTag.src = 'https://atlas.microsoft.com/sdk/javascript/mapcontrol/3/atlas.min.js';
        scriptTag.async = true;
        document.head.appendChild(scriptTag);
    }
    _isDashboardCommentEnabled() {
        var _a, _b;
        return this.embedOptions.mode === BoldBI.Mode.View &&
            ((_b = (_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.comment) === true;
    }
    _loadDependentDesignerFiles(that) {
        if (window.BoldBIDashboard instanceof Object &&
            window.BoldBIDashboard.createObject instanceof Function &&
            window.Designer instanceof Object) {
            that._addedDependentFiles(that, that.ejViewerDependentFiles, false);
            if (that.embedOptions.mode == BoldBI.Mode.Design || that.embedOptions.mode == BoldBI.Mode.DataSource || that.embedOptions.mode == BoldBI.Mode.Connection) {
                that._addedDependentFiles(that, that.ejDesignerDependentFiles, false);
            }
        }
        else {
            setTimeout(that._loadDependentDesignerFiles, 50, that);
        }
    }
    _addWrapperDependentFiles(obj, fileUriArray) {
        const that = obj;
        fileUriArray.forEach(function (file) {
            if (!(file == 'jquery-ui.min.js' && window.jQuery.ui != undefined && window.jQuery.ui.version == '1.14.1')) {
                const scriptTag = document.createElement('script');
                if (this.embedOptions.nonce) {
                    scriptTag.nonce = this.embedOptions.nonce;
                }
                if (file == 'jquery.easing.1.3.min.js') {
                    scriptTag.src = this._appendEmbedResourceVersion((that.embedOptions.environment == BoldBI.Environment.Enterprise) ? that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/script/" + file : that.rootUrl + '/cdn/scripts/designer/' + file : that.cdnLink + '/scripts/designer/' + file);
                }
                else if (file == 'jquery-ui.min.js') {
                    //scriptTag.src = this.maskedCdnUrl.slice(0, -1) + 'jquery-ui.min.js';
                    scriptTag.src = this._appendEmbedResourceVersion((that.embedOptions.environment == BoldBI.Environment.Enterprise) ? that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/script/" + file : that.rootUrl + '/cdn/scripts/' + file : that.cdnLink + '/scripts/' + file);
                }
                this._trackDependencyScript(scriptTag, true);
                document.head.appendChild(scriptTag);
                scriptTag.onerror = (arg) => this._handleEnvironmentError(arg);
            }
        }.bind(that));
    }
    _getEmbedResourceVersion() {
        const version = this.resourceVersion || this.embedSDKWrapperVersion || '';
        return this._isValidResourceVersion(version) ? version : this.embedSDKWrapperVersion || '';
    }
    _isValidResourceVersion(version) {
        return typeof version === 'string' && /^[0-9A-Za-z.-]{1,30}$/.test(version);
    }
    _isBoldBIStaticResource(url) {
        return url.indexOf('/cdn/scripts/') >= 0 ||
            url.indexOf('/cdn/css/') >= 0 ||
            url.indexOf('/designer/localization/') >= 0 ||
            url.indexOf('/cdn/css/designer/') >= 0 ||
            url.indexOf('/scripts/designer/') >= 0 ||
            url.indexOf('/css/designer/') >= 0 ||
            url.indexOf('/localization/') >= 0;
    }
    _appendEmbedResourceVersion(url) {
        const version = this._getEmbedResourceVersion();
        if (this._isEmptyOrSpaces(url) || this._isEmptyOrSpaces(version) || !this._isBoldBIStaticResource(url)) {
            return url;
        }
        const excludedVersionedFiles = [
            '/cdn/scripts/designer/jquery-3.5.0.min.js',
            '/cdn/scripts/designer/jquery.easing.1.3.min.js',
            '/cdn/scripts/jquery-ui.min.js'
        ];
        if (excludedVersionedFiles.some((file) => url.indexOf(file) >= 0)) {
            return url;
        }
        if (url.indexOf('v=') >= 0) {
            return url;
        }
        const separator = url.indexOf('?') === -1 ? '?' : '&';
        return url + separator + 'v=' + encodeURIComponent(version);
    }
    _resolveThemeString(newValue, oldValue, defaultValue = '') {
        if (!this._isEmptyOrSpaces(newValue)) {
            return newValue.trim();
        }
        if (!this._isEmptyOrSpaces(oldValue)) {
            return oldValue.trim();
        }
        return defaultValue;
    }
    _resolveThemeBoolean(newValue, oldValue, defaultValue = false) {
        if (typeof newValue === 'boolean') {
            return newValue;
        }
        if (typeof oldValue === 'boolean') {
            return oldValue;
        }
        return defaultValue;
    }
    _addedDependentFiles(that, fileUriArray, isCSS) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x;
        let fileUri = '';
        const localTheme = this._resolveThemeBoolean((_b = (_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.theme) === null || _b === void 0 ? void 0 : _b.localTheme, (_d = (_c = this.embedOptions.dashboardSettings) === null || _c === void 0 ? void 0 : _c.themeSettings) === null || _d === void 0 ? void 0 : _d.isLocalTheme);
        const themeAppearance = this._resolveThemeString((_g = (_f = (_e = this.embedOptions) === null || _e === void 0 ? void 0 : _e.settings) === null || _f === void 0 ? void 0 : _f.theme) === null || _g === void 0 ? void 0 : _g.appearance, (_k = (_j = (_h = this.embedOptions) === null || _h === void 0 ? void 0 : _h.dashboardSettings) === null || _j === void 0 ? void 0 : _j.themeSettings) === null || _k === void 0 ? void 0 : _k.appearance, 'light');
        const themeApplication = this._resolveThemeString((_o = (_m = (_l = this.embedOptions) === null || _l === void 0 ? void 0 : _l.settings) === null || _m === void 0 ? void 0 : _m.theme) === null || _o === void 0 ? void 0 : _o.application, (_r = (_q = (_p = this.embedOptions) === null || _p === void 0 ? void 0 : _p.dashboardSettings) === null || _q === void 0 ? void 0 : _q.themeSettings) === null || _r === void 0 ? void 0 : _r.application);
        const themeDashboard = this._resolveThemeString((_u = (_t = (_s = this.embedOptions) === null || _s === void 0 ? void 0 : _s.settings) === null || _t === void 0 ? void 0 : _t.theme) === null || _u === void 0 ? void 0 : _u.dashboard, (_x = (_w = (_v = this.embedOptions) === null || _v === void 0 ? void 0 : _v.dashboardSettings) === null || _w === void 0 ? void 0 : _w.themeSettings) === null || _x === void 0 ? void 0 : _x.dashboard);
        fileUriArray.forEach(function (file) {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j;
            if (!that._checkDepedentFileExists(file, isCSS)) {
                if (isCSS) {
                    const fontFamilyValue = this._resolveThemeString((_c = (_b = (_a = this.embedOptions) === null || _a === void 0 ? void 0 : _a.settings) === null || _b === void 0 ? void 0 : _b.theme) === null || _c === void 0 ? void 0 : _c.fontFamily, (_d = this.embedOptions.dashboardSettings) === null || _d === void 0 ? void 0 : _d.fontFamily);
                    if (that.embedOptions.environment == BoldBI.Environment.Enterprise) {
                        if (file == 'font-server.min.css') {
                            fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/css/" + file : that.rootUrl + '/cdn/css/' + file;
                        }
                        else if (file == 'bootstrap.min.css') {
                            fileUri = that.rootUrl + '/Content/Styles/Bootstrap/' + file;
                        }
                        else if (file == 'pinboard-embed.min.css') {
                            fileUri = that.rootUrl + '/cdn/css/' + file;
                        }
                        else if (file == 'dashboard-viewer-bundle.min.css') {
                            fileUri = that.rootUrl + '/cdn/css/designer/' + file;
                        }
                        else if (file == 'dashboard-designer.min.css') {
                            fileUri = that.rootUrl + '/cdn/css/designer/' + file;
                        }
                        else if (file == 'boldbi.theme.definition.min.css') {
                            if (!localTheme && themeAppearance && !that.embedOptions.enableDomainMasking) {
                                fileUri = that.rootUrl + '/cdn/css/designer/' + themeAppearance + '/' + file;
                            }
                            else {
                                fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/css/light/" + file : that.rootUrl + '/cdn/css/designer/light/' + file;
                            }
                        }
                        else if (file == 'application.theme.css' || file == 'dashboard.theme.css') {
                            if (!localTheme && themeDashboard) {
                                fileUri = that.customThemeUrl + '/dashboard?theme=' + themeDashboard;
                            }
                            else if (!localTheme && themeApplication) {
                                fileUri = that.customThemeUrl + '/application?theme=' + themeApplication;
                            }
                        }
                        else if (file == 'font-family.min.css') {
                            const fontFamilyUrl = this.rootUrl.replace(/\/bi(?!.*\/bi)/, '/ums/user-interface/fonts');
                            fileUri = fontFamilyUrl + '?family=' + fontFamilyValue;
                        }
                        else {
                            fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/css/" + file : that.rootUrl + '/cdn/css/designer/' + file;
                        }
                    }
                    else {
                        if (file == 'font-server.min.css') {
                            fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/css/" + file : that.cdnLink + '/css/' + file;
                        }
                        else if (file == 'bootstrap.min.css') {
                            fileUri = that.cdnLink + '/css/' + file;
                        }
                        else if (file == 'pinboard-embed.min.css') {
                            fileUri = that.cdnLink + '/css/' + file;
                        }
                        else if (file == 'boldbi.theme.definition.min.css') {
                            if (!localTheme && themeAppearance) {
                                fileUri = that.cdnLink + '/css/designer/' + themeAppearance + '/' + file;
                            }
                            else {
                                fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/css/light/" + file : that.cdnLink + '/css/designer/light/' + file;
                            }
                        }
                        else if (file == 'application.theme.css' || file == 'dashboard.theme.css') {
                            if (!localTheme && themeDashboard) {
                                fileUri = that.rootUrl + '/theme/styles/dashboard?theme=' + themeDashboard;
                            }
                            else if (!localTheme && themeApplication) {
                                fileUri = that.rootUrl + '/theme/styles/application?theme=' + themeApplication;
                            }
                        }
                        else if (file == 'font-family.min.css') {
                            fileUri = that.rootUrl + '/user-interface/fonts?family=' + fontFamilyValue;
                        }
                        else {
                            fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/css/" + file : that.cdnLink + '/css/designer/' + file;
                        }
                    }
                    fileUri = that._appendEmbedResourceVersion(fileUri);
                    const cssTag = document.createElement('link');
                    cssTag.rel = 'stylesheet';
                    cssTag.href = fileUri;
                    if (bbEmbed('link[href="' + fileUri + '"]').length < 1) {
                        document.head.appendChild(cssTag);
                    }
                }
                else {
                    if (that.embedOptions.environment == BoldBI.Environment.Enterprise) {
                        const appLocaleName = !this._isEmptyOrSpaces((_f = (_e = this.embedOptions) === null || _e === void 0 ? void 0 : _e.localeSettings) === null || _f === void 0 ? void 0 : _f.appLocale) ? this.embedOptions.localeSettings.appLocale : !this._isEmptyOrSpaces((_j = (_h = (_g = this.embedOptions) === null || _g === void 0 ? void 0 : _g.settings) === null || _h === void 0 ? void 0 : _h.locale) === null || _j === void 0 ? void 0 : _j.appLocale) ? this.embedOptions.settings.locale.appLocale : 'en-US';
                        if (file == 'bootstrap.min.js') {
                            fileUri = that.rootUrl + '/cdn/scripts/' + file;
                        }
                        else if (file == 'designerlocalization.js') {
                            fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/script/" + file : that.rootUrl + '/designer/localization/' + file + '?c=' + appLocaleName;
                        }
                        else if (file == 'signalr.min.js') {
                            fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/script/" + file : that.rootUrl + '/cdn/scripts/signalr/' + file;
                        }
                        else if (file == 'bbi-unifiedaiagent.min.js') {
                            fileUri = that.rootUrl + '/cdn/scripts/designer/' + file;
                        }
                        else if (file == 'dashboard-designer-dependency.min.js') {
                            fileUri = that.rootUrl + '/cdn/scripts/designer/' + file;
                        }
                        else {
                            fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/script/" + file : that.rootUrl + '/cdn/scripts/designer/' + file;
                        }
                    }
                    else {
                        if (file == 'bootstrap.min.js') {
                            fileUri = that.cdnLink + '/scripts/' + file;
                        }
                        else if (file == 'designerlocalization.js') {
                            fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/script/" + file : that.designerRootUrl + '/localization/' + file;
                        }
                        else if (file == 'signalr.min.js') {
                            fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/script/" + file : that.cdnLink + '/scripts/signalr/' + file;
                        }
                        else {
                            fileUri = that.embedOptions.enableDomainMasking ? this.maskedCdnUrl + this.embedSDKWrapperVersion + "/script/" + file : that.cdnLink + '/scripts/designer/' + file;
                        }
                    }
                    fileUri = that._appendEmbedResourceVersion(fileUri);
                    const scriptTag = document.createElement('script');
                    scriptTag.type = 'text/javascript';
                    // Dynamically appended scripts are async by default. These files include
                    // runtime prerequisites, so preserve the declared dependency order.
                    scriptTag.async = false;
                    scriptTag.src = fileUri;
                    if (this.embedOptions.nonce) {
                        scriptTag.nonce = this.embedOptions.nonce;
                    }
                    if (bbEmbed('script[src= "' + fileUri + '"]').length < 1) {
                        that._trackDependencyScript(scriptTag, true);
                        document.head.appendChild(scriptTag);
                    }
                    scriptTag.onerror = (arg) => this._handleEnvironmentError(arg);
                }
            }
        }.bind(that));
    }
    _checkDepedentFileExists(file, isCSS) {
        let isFileExists = false;
        const selectItem = isCSS ? 'link' : 'script';
        const tagList = document.head.querySelectorAll(selectItem);
        tagList.forEach((tag) => {
            if (!isFileExists) {
                if (isCSS) {
                    isFileExists = tag.href.indexOf(file) != -1;
                }
                else {
                    isFileExists = tag.src.indexOf(file) != -1;
                    if (isFileExists)
                        this._trackDependencyScript(tag);
                }
            }
        });
        return isFileExists;
    }
    getDashboardData() {
        const designerInstance = this._getDashboardInstance();
        const data = designerInstance.getDashboardData();
        return data;
    }
    _renderPinboard(itemDetail) {
        var _a, _b, _c, _d;
        const header = typeof ((_a = this.embedOptions.pinboardSettings) === null || _a === void 0 ? void 0 : _a.enablePinboardHeader) === 'boolean' ? (_b = this.embedOptions.pinboardSettings) === null || _b === void 0 ? void 0 : _b.enablePinboardHeader : (_d = (_c = this.embedOptions.settings.pinboard) === null || _c === void 0 ? void 0 : _c.header) !== null && _d !== void 0 ? _d : true;
        const widgetContainer = bbEmbed('<div id="server-app-container" style="background: #f9f9f9; overflow: hidden !important;min-height: 600px; width:' + this.embedOptions.width + ';"><div id="content-area" class="clearfix col-12 e-waitingpopup e-js" style="padding: 0;padding-bottom: 30px"><div id="homepage-page-container"><div id="homepage-header" style="display:' + (header ? 'block' : 'none') + ';font-family:var(--font-family)"><div id="element-container"><div id="homepage-menu" style="margin-top: 5px"><span id="homepage-list-container" style="font-size: 15px;width: 165px;line-height: 18px;padding: 25px;">' + this.embedOptions.pinboardName + '</span></div><div id="options-container"><div id="pinboard-fullscreen" class="server-banner-icon e-dashboard-banner-icon bbi-dbrd-designer-hoverable su su-maximize-1 e-icon-dbrd-theme" data-tooltip="Fullscreen" data-name="fullscreen" data-event="true" style="font-size: 14px;display: block;float: left;margin: 8px 15px 0 7px; cursor: pointer"></div><div id="divider"></div><div id="layout-container"><div id="layout" class="dropdown-toggle" data-bs-toggle="dropdown">Edit Layout</div><div class="dropdown-menu" id="layout-items" role="menu"><span class="su su-single-column" id="1"></span><span class="su su-two-column" id="11"></span><span class="su su-small-big-column" id="12"></span><span class="su su-big-small-column" id="21"></span><span class="su su-three-column" id="111"></span></div></div></div></div></div><div id="widget-container" data-homepage-id="" data-current-layout="" data-virtual-homepage="" style="margin-bottom: 30px"></div></div></div></div>');
        bbEmbed('#' + this.embedOptions.embedContainerId).append(widgetContainer);
        this._createPinboardDom(itemDetail);
        this._renderItem(itemDetail);
        this._removeElementsClass(this.embedOptions.embedContainerId, '.preloader-wrap', 'viewer-blue-loader');
        const that = this;
        bbEmbed(document).on('click', '.unpin-widget', function (e) {
            var _a, _b, _c, _d, _e, _f;
            e.preventDefault();
            const unpinWidgetInstance = bbEmbed('#' + bbEmbed(e.target).parents('li').find('.pinWidget').attr('id') + '_embeddedbi').data('BoldBIDashboardDesigner');
            const clientFnc = window[(_b = (_a = that.embedOptions.events) === null || _a === void 0 ? void 0 : _a.pinboard) === null || _b === void 0 ? void 0 : _b.onUnpin];
            if (clientFnc instanceof Function) {
                clientFnc.call(this, unpinWidgetInstance);
            }
            if (((_d = (_c = that.embedOptions.events) === null || _c === void 0 ? void 0 : _c.pinboard) === null || _d === void 0 ? void 0 : _d.onUnpin) instanceof Function) {
                (_f = (_e = that.embedOptions.events) === null || _e === void 0 ? void 0 : _e.pinboard) === null || _f === void 0 ? void 0 : _f.onUnpin.call(that, unpinWidgetInstance);
            }
            that.column = parseInt(bbEmbed(this).closest('ul').attr('data-column-id'), 10);
            that.position = bbEmbed(this).parents('li').index() + 1;
            unpinWidgetInstance.destroy();
            that._unPinItem(that.column, that.position);
        });
        bbEmbed(document).on('click', '#pinboard-fullscreen', function () {
            const embedElement = bbEmbed('#server-app-container')[0];
            if (!document.fullscreenElement && !document.mozFullScreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement) {
                bbEmbed('#server-app-container').removeAttr('style');
                bbEmbed('#server-app-container').attr('style', 'background-color: #f9f9f9; overflow: auto !important');
                if (embedElement.requestFullscreen) {
                    embedElement.requestFullscreen();
                }
                else if (embedElement.msRequestFullscreen) {
                    embedElement.msRequestFullscreen();
                }
                else if (embedElement.mozRequestFullScreen) {
                    embedElement.mozRequestFullScreen();
                }
                else if (embedElement.webkitRequestFullscreen) {
                    embedElement.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
                }
                else {
                    if ('ActiveXObject' in window) {
                        const wscript = new ActiveXObject('Wscript.shell');
                        wscript.SendKeys('{F11}');
                        setTimeout(function () {
                            if ((screen.availHeight || screen.height - 30) <= window.innerHeight) {
                                bbEmbed('#pinboard-fullscreen').removeClass('su-maximize-1').addClass('su-minimize').attr('data-tooltip', 'Exit Fullscreen');
                            }
                            else {
                                bbEmbed('#pinboard-fullscreen').addClass('su-maximize-1').removeClass('su-minimize').attr('data-tooltip', 'Fullscreen');
                            }
                        }, 400);
                    }
                }
            }
            else {
                bbEmbed('#server-app-container').attr('style', 'background-color: #f9f9f9; height:' + bbEmbed('#content-area').height() + 'px;overflow: hidden !important;min-height: 600px; width:' + that.embedOptions.width + '');
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                }
                else if (document.msExitFullscreen) {
                    document.msExitFullscreen();
                }
                else if (document.mozCancelFullScreen) {
                    document.mozCancelFullScreen();
                }
                else if (document.webkitExitFullscreen) {
                    document.webkitExitFullscreen();
                }
            }
        });
        bbEmbed(document).on('click', '#layout-items span', function () {
            var _a, _b, _c, _d, _e, _f;
            const clientFnc = window[(_b = (_a = that.embedOptions.events) === null || _a === void 0 ? void 0 : _a.pinboard) === null || _b === void 0 ? void 0 : _b.onLayoutChange];
            if (clientFnc instanceof Function) {
                clientFnc.call(this, bbEmbed('#widget-container'));
            }
            if (((_d = (_c = that.embedOptions.events) === null || _c === void 0 ? void 0 : _c.pinboard) === null || _d === void 0 ? void 0 : _d.onLayoutChange) instanceof Function) {
                (_f = (_e = that.embedOptions.events) === null || _e === void 0 ? void 0 : _e.pinboard) === null || _f === void 0 ? void 0 : _f.onLayoutChange.call(that, bbEmbed('#widget-container'));
            }
            const currentLayout = bbEmbed('#widget-container').attr('data-current-layout');
            bbEmbed('#widget-container').attr('data-current-layout', bbEmbed(this).attr('id'));
            bbEmbed('#layout-items span').removeClass('active');
            bbEmbed(this).addClass('active');
            switch (bbEmbed(this).attr('id')) {
                case '1':
                    if (currentLayout != '1') {
                        that.changeLayout(1);
                        if (currentLayout == '111') {
                            that.appendListItem(1, 2);
                        }
                        else if (currentLayout == '11' || currentLayout == '12' || currentLayout == '21') {
                            that.appendListItem(1, 1);
                        }
                        that._setLayout(1);
                    }
                    break;
                case '11':
                    if (currentLayout != '11') {
                        that.changeLayout(11);
                        if (currentLayout == '111') {
                            that.appendListItem(2, 1);
                        }
                        else if (currentLayout == '1') {
                            that.createEmptyList(2, 2);
                        }
                        that._setLayout(11);
                    }
                    break;
                case '12':
                    if (currentLayout != '12') {
                        that.changeLayout(12);
                        if (currentLayout == '111') {
                            that.appendListItem(2, 1);
                        }
                        else if (currentLayout == '1') {
                            that.createEmptyList(2, 2);
                        }
                        that._setLayout(12);
                    }
                    break;
                case '21':
                    if (currentLayout != '21') {
                        that.changeLayout(21);
                        if (currentLayout == '111') {
                            that.appendListItem(2, 1);
                        }
                        else if (currentLayout == '1') {
                            that.createEmptyList(2, 2);
                        }
                        that._setLayout(21);
                    }
                    break;
                case '111':
                    if (currentLayout != '111') {
                        that.changeLayout(111);
                        if (currentLayout == '1') {
                            that.createEmptyList(2, 3);
                        }
                        else if (currentLayout == '11' || currentLayout == '12' || currentLayout == '21') {
                            that.createEmptyList(3, 3);
                        }
                        that._setLayout(111);
                    }
                    break;
            }
        });
        bbEmbed.map(that.pinboardDetails, function (value) {
            that.isWidgetMode = true;
            that.widgetName = that.authToken ? value.Id : value.WidgetId;
            that.isDashboardViewMode = false;
            that.dashboardViewName = '';
            const response = {
                Apistatus: true,
                Data: that.authToken ? value : JSON.parse(value),
                Status: true
            };
            that._renderDashboard(response);
        });
    }
    _widgetNamesEmpty() {
        const error = embeddingLocalization_1.errorMessages['EmptyWidgetName'];
        for (let index = 0; index < this.embedOptions.widgetList.length; index++) {
            const currentWidget = this.embedOptions.widgetList[Number(index)];
            if (this._isEmptyOrSpaces(currentWidget.widgetName)) {
                this.errorOnContainer(error, currentWidget.containerId);
                this.embedOptions.widgetList.splice(index, 1);
                index--;
            }
        }
        return this.embedOptions.widgetList.length > 0;
    }
    errorOnContainer(error, containerId) {
        const errorMessage = '<div id="embedded-bi-error" style="display:table;height:100%;width:100%;"><div style="display: table-cell;vertical-align: middle;text-align: center;"><div style="display: inline-block;"><img src=' + this.errorImage + ' style="float: left"/><div style="float: left;margin-left: 10px;line-height: 20px;">BoldBI Embedded: ' + error + '</div></div>';
        document.getElementById(containerId).innerHTML = errorMessage;
    }
    createEmptyList(from, to) {
        for (let i = from; i <= to; i++) {
            bbEmbed('#widget-container').append('<ul id="column-' + i + '" data-column-id="' + i + '" data-child-count="0"><li class="empty click-container"><div class="empty-content empty-homepage"><span class="drag-widget" style="font-family:var(--font-family)">Drag your widgets here to customize layout</span></div></li></ul>');
        }
    }
    appendListItem(appendTo, count) {
        for (let i = appendTo + 1; i <= appendTo + count; i++) {
            if (bbEmbed('#column-' + i + ' li:not(.empty)').length > 0) {
                bbEmbed('#column-' + appendTo + ' li.empty').remove();
            }
            bbEmbed('#column-' + appendTo).append(bbEmbed('#column-' + i + ' li:not(.empty)'));
            bbEmbed('#column-' + i).remove();
        }
    }
    changeLayout(layout) {
        const that = this;
        let data;
        that.homepageItemId = bbEmbed('#widget-container').attr('data-homepage-id');
        that.isVirtualHomepage = bbEmbed('#widget-container').attr('data-virtual-homepage');
        if (that.homepageItemId == '' && that.isVirtualHomepage) {
            //that.homepageItemId = saveVirtualHomepage();
            bbEmbed('#initial-message').hide();
        }
        const embedQueryString = 'embed_nonce=' + this._uuidv4Generator() +
            '&homepageId=' + that.homepageItemId +
            '&layout=' + layout +
            '&embed_mode=' + this.embedOptions.mode +
            '&embed_timestamp=' + Math.round((new Date()).getTime() / 1000) +
            '&embed_expirationtime=' + this.embedOptions.expirationTime;
        if (!that.authToken && !that._isEmptyOrSpaces(that.embedOptions.authorizationServer.url)) {
            data = {
                embedQuerString: encodeURI(embedQueryString),
                embedQueryString: encodeURI(embedQueryString),
                dashboardServerApiUrl: this.dashboardServerApiUrl
            };
            this._xhrRequestHelper('POST', this.embedOptions.authorizationServer.url, data, this.embedOptions.authorizationServer.headers, this._changeLayoutSuccess);
        }
        else {
            const token = this._validatetoken(that.authToken);
            data = {
                'homepageId': that.homepageItemId,
                'layout': layout
            };
            bbEmbed.ajax({
                async: false,
                type: 'POST',
                url: that.dashboardServerApiUrl + this.embedGetDetailsEndPoint,
                headers: {
                    'Authorization': token
                },
                data: JSON.stringify(data),
                contentType: 'application/json',
                success: bbEmbed.proxy(that._changeLayoutSuccess, that)
            });
        }
    }
    _checkEmptyHomepage() {
        let length = 0;
        let isEmptyHomepage = false;
        bbEmbed('#widget-container ul').each(function (i) {
            length = bbEmbed('#column-' + (i + 1) + ' li:not(".empty")').length;
            isEmptyHomepage = length > 0 ? false : true;
            return length > 0 ? false : true;
        });
        return isEmptyHomepage;
    }
    _setLayout(layout) {
        const itemType = bbEmbed('#widget-container').attr('data-item-type').toLowerCase();
        bbEmbed('#layout-items').find('span#' + layout).addClass('active');
        switch (layout) {
            case 1:
                bbEmbed('#column-1').removeClass().addClass('col-lg-12 col-md-12 col-sm-12 col-12');
                break;
            case 11:
                bbEmbed('#column-1,#column-2').removeClass().addClass('col-lg-6 col-md-6 col-sm-6 col-6');
                break;
            case 12:
                bbEmbed('#column-1').removeClass().addClass('col-lg-4 col-md-4 col-sm-4 col-4');
                bbEmbed('#column-2').removeClass().addClass('col-lg-8 col-md-8 col-sm-8 col-8');
                break;
            case 21:
                bbEmbed('#column-1').removeClass().addClass('col-lg-8 col-md-8 col-sm-8 col-8');
                bbEmbed('#column-2').removeClass().addClass('col-lg-4 col-md-4 col-sm-4 col-4');
                break;
            case 111:
                bbEmbed('#column-1,#column-2,#column-3').removeClass().addClass('col-lg-4 col-md-4 col-sm-4 col-4');
                break;
        }
        const isEmptyHomepage = this._checkEmptyHomepage();
        if (isEmptyHomepage) {
            if (!window.IsMobile) {
                bbEmbed('#widget-container ul li.empty .empty-content').find('.drag-widget').hide();
                bbEmbed('#widget-container ul li.empty .empty-content').removeClass('non-empty-homepage').addClass('empty-homepage');
            }
            else {
                bbEmbed('#widget-container ul li.empty .empty-content').removeClass('non-empty-homepage').addClass('mobile-empty-homepage');
                bbEmbed('#widget-container ul li.empty .empty-content').find('.drag-widget').text('Log in using a desktop client to add widgets to this pinboard.').show();
                bbEmbed('#widget-container ul li.empty').css('border', 'none');
            }
        }
        if (itemType != 'dashboard') {
            const that = this;
            this.enableSorting();
            this.setListMinimumHeight();
            bbEmbed('.pinBoardDbrd').each(function () {
                const dbrdInstance = that._getDashboardInstance(this.id);
                const clientFnc = window[that.embedOptions.events.onResize];
                if (clientFnc instanceof Function) {
                    clientFnc.call(that, dbrdInstance);
                }
                if (that.embedOptions.events.onResize instanceof Function) {
                    that.embedOptions.events.onResize.call(that, dbrdInstance);
                }
                dbrdInstance.resizeDashboard();
            });
        }
    }
    setListMinimumHeight() {
        const tempArr = [];
        bbEmbed('#widget-container > ul').each(function (i) {
            let tempVar = 0;
            bbEmbed(this).find('li').each(function () {
                tempVar = tempVar + bbEmbed(this).innerHeight() + 20;
            });
            tempArr[`${i}`] = tempVar;
        });
        const minimumHeight = Math.max(...tempArr) > 400 ? Math.max(...tempArr) : 440;
        bbEmbed('#widget-container > ul').css('min-height', minimumHeight);
        bbEmbed('#server-app-container').height(bbEmbed('#content-area').height());
    }
    enableSorting() {
        if (typeof window.bbEmbed.uniqueSort !== 'function') {
            window.bbEmbed.uniqueSort = window.bbEmbed.unique;
        }
        const that = this;
        window.bbEmbed('#column-1, #column-2, #column-3').sortable({
            connectWith: 'ul',
            placeholder: 'placeholder',
            handle: '.e-rteItem .e-rte-content, .bbi-dbrd-control-header:not(.bbi-dbrd-control-menu-icon)',
            cancel: '.empty, .bbi-dbrd-control-menu-icon',
            containment: '#server-app-container',
            cursor: 'move',
            tolerance: 'pointer',
            scroll: true,
            scrollSensitivity: 10,
            scrollSpeed: 20,
            update: function (event, ui) {
                that.toColumn = bbEmbed(event.target).data('column-id');
                that.toPosition = ui.item.index() + 1;
            },
            start: function (event, ui) {
                var _a, _b, _c, _d, _e, _f;
                bbEmbed('li.placeholder').append('<div class="placeholder-text" style="color: dimgray; font-size: 20px;padding-top: 10px;text-align: center;font-family:var(--font-family)">Drag your widgets here to customize layout</div>');
                bbEmbed('li.placeholder').css({ 'height': ui.item.height().toString() + 'px', 'background-color': '#eeeeee', 'border': 'dashed lightgray' });
                bbEmbed('#widget-container ul li.empty').remove();
                that.fromColumn = bbEmbed(event.target).data('column-id');
                that.fromPosition = ui.item.index() + 1;
                that.toColumn = bbEmbed(event.target).data('column-id');
                that.toPosition = ui.item.index() + 1;
                const dragPinWidgetInstance = bbEmbed('#' + ui.item.find('.pinWidget').attr('id') + '_embeddedbi').data('BoldBIDashboardDesigner');
                const clientFnc = window[(_b = (_a = that.embedOptions.events) === null || _a === void 0 ? void 0 : _a.pinboard) === null || _b === void 0 ? void 0 : _b.onDrag];
                if (clientFnc instanceof Function) {
                    clientFnc.call(this, dragPinWidgetInstance);
                }
                if (((_d = (_c = that.embedOptions.events) === null || _c === void 0 ? void 0 : _c.pinboard) === null || _d === void 0 ? void 0 : _d.onDrag) instanceof Function) {
                    (_f = (_e = that.embedOptions.events) === null || _e === void 0 ? void 0 : _e.pinboard) === null || _f === void 0 ? void 0 : _f.onDrag.call(that, dragPinWidgetInstance);
                }
            },
            stop: function (event, ui) {
                var _a, _b, _c, _d, _e, _f;
                that.showEmptyList();
                const clientFnc = window[(_b = (_a = that.embedOptions.events) === null || _a === void 0 ? void 0 : _a.pinboard) === null || _b === void 0 ? void 0 : _b.onDrop];
                const dropPinWidgetInstance = bbEmbed('#' + ui.item.find('.pinWidget').attr('id') + '_embeddedbi').data('BoldBIDashboardDesigner');
                if (clientFnc instanceof Function) {
                    clientFnc.call(this, dropPinWidgetInstance);
                }
                if (((_d = (_c = that.embedOptions.events) === null || _c === void 0 ? void 0 : _c.pinboard) === null || _d === void 0 ? void 0 : _d.onDrop) instanceof Function) {
                    (_f = (_e = that.embedOptions.events) === null || _e === void 0 ? void 0 : _e.pinboard) === null || _f === void 0 ? void 0 : _f.onDrop.call(that, dropPinWidgetInstance);
                }
                if (!(that.fromColumn == that.toColumn && that.fromPosition == that.toPosition)) {
                    if (that.fromColumn != that.toColumn) {
                        window.bbEmbed('#' + ui.item.find('.pinWidget').attr('id') + '_embeddedbi').data('BoldBIDashboardDesigner').resizeDashboard();
                    }
                    that.dragAndDrop(that.fromColumn, that.toColumn, that.fromPosition, that.toPosition);
                }
                that.setListMinimumHeight();
            }
        });
        window.bbEmbed('#column-1, #column-2, #column-3').disableSelection();
    }
    showEmptyList() {
        bbEmbed('#widget-container ul').each(function (i) {
            if (bbEmbed('#column-' + (i + 1) + ' li').length < 1) {
                bbEmbed('#column-' + (i + 1)).append('<li class="empty click-container"><div class="empty-content empty-homepage"><span class="drag-widget" style="font-family:var(--font-family)">Drag your widgets here to customize layout</span></div></li>');
            }
        });
    }
    dragAndDrop(fromColumn, toColumn, fromPosition, toPosition) {
        const that = this;
        let data;
        const homepageItemId = bbEmbed('#widget-container').attr('data-homepage-id');
        const from = { Column: fromColumn, Position: fromPosition };
        const to = { Column: toColumn, Position: toPosition };
        const embedQueryString = 'embed_nonce=' + this._uuidv4Generator() +
            '&homepageId=' + homepageItemId +
            '&moveFrom=' + JSON.stringify(from) +
            '&moveTo=' + JSON.stringify(to) +
            '&embed_mode=' + this.embedOptions.mode +
            '&embed_timestamp=' + Math.round((new Date()).getTime() / 1000) +
            '&embed_expirationtime=' + this.embedOptions.expirationTime;
        if (!that.authToken && !that._isEmptyOrSpaces(that.embedOptions.authorizationServer.url)) {
            data = {
                embedQuerString: encodeURI(embedQueryString),
                embedQueryString: encodeURI(embedQueryString),
                dashboardServerApiUrl: this.dashboardServerApiUrl
            };
            this._xhrRequestHelper('POST', this.embedOptions.authorizationServer.url, data, this.embedOptions.authorizationServer.headers, this._dragAndDropSuccess);
        }
        else {
            var token = this._validatetoken(that.authToken);
            data = {
                'homepageId': homepageItemId,
                'moveFrom': JSON.stringify(from),
                'moveTo': JSON.stringify(to)
            };
            bbEmbed.ajax({
                async: false,
                type: 'POST',
                url: that.dashboardServerApiUrl + this.embedGetDetailsEndPoint,
                data: JSON.stringify(data),
                headers: {
                    'Authorization': token
                },
                contentType: 'application/json',
                success: bbEmbed.proxy(that._dragAndDropSuccess, that)
            });
        }
    }
    _unPinItem(column, position) {
        const that = this;
        let data;
        const homepageItemId = bbEmbed('#widget-container').attr('data-homepage-id');
        const unpinPosition = { Column: column, Position: position };
        const embedQueryString = 'embed_nonce=' + this._uuidv4Generator() +
            '&homepageId=' + homepageItemId +
            '&unpinPosition=' + JSON.stringify(unpinPosition) +
            '&isUnpin=' + true +
            '&embed_mode=' + this.embedOptions.mode +
            '&embed_timestamp=' + Math.round((new Date()).getTime() / 1000) +
            '&embed_expirationtime=' + this.embedOptions.expirationTime;
        if (!that.authToken && !that._isEmptyOrSpaces(that.embedOptions.authorizationServer.url)) {
            data = {
                embedQuerString: encodeURI(embedQueryString),
                embedQueryString: encodeURI(embedQueryString),
                dashboardServerApiUrl: this.dashboardServerApiUrl
            };
            this._xhrRequestHelper('POST', this.embedOptions.authorizationServer.url, data, this.embedOptions.authorizationServer.headers, this._unPinSuccess);
        }
        else {
            let token = this._validatetoken(that.authToken);
            data = {
                'homepageId': homepageItemId,
                'unpinPosition': JSON.stringify(unpinPosition),
                'isUnpin': true
            };
            bbEmbed.ajax({
                async: false,
                type: 'POST',
                url: that.dashboardServerApiUrl + this.embedGetDetailsEndPoint,
                headers: {
                    'Authorization': token
                },
                data: JSON.stringify(data),
                contentType: 'application/json',
                success: bbEmbed.proxy(that._unPinSuccess, that)
            });
        }
    }
    _unPinSuccess(result) {
        if (result.Status) {
            bbEmbed('#column-' + this.column + ' li:eq(' + (this.position - 1) + ')').remove();
            this.showEmptyList();
            const isEmptyHomepage = this.checkEmptyHomepage();
            if (isEmptyHomepage) {
                bbEmbed('#widget-container ul li.empty .empty-content').find('.drag-widget').hide();
                bbEmbed('#widget-container ul li.empty .empty-content').removeClass('non-empty-homepage').addClass('empty-homepage');
            }
            this.setListMinimumHeight();
        }
    }
    checkEmptyHomepage() {
        let length = 0;
        let isEmptyHomepage = false;
        bbEmbed('#widget-container ul').each(function (i) {
            length = bbEmbed('#column-' + (i + 1) + ' li:not(".empty")').length;
            isEmptyHomepage = length > 0 ? false : true;
            return length > 0 ? false : true;
        });
        return isEmptyHomepage;
    }
    _renderItem(itemDetail) {
        const that = this;
        const isEmptyHomepage = this._checkEmptyHomepage();
        if (isEmptyHomepage) {
            bbEmbed('#widget-container ul li.empty .empty-content').find('.drag-widget').hide();
            bbEmbed('#widget-container ul li.empty .empty-content').removeClass('non-empty-homepage').addClass('empty-homepage');
        }
        bbEmbed('#widget-container').hide();
        if (itemDetail.ItemType.toLowerCase() == 'widget') {
            this._setLayout(itemDetail.ColumnInfo.Layout);
            const column = itemDetail.ColumnInfo.Column;
            bbEmbed.each(column, function (i) {
                if (column[`${i}`].Item.length > 0) {
                    bbEmbed.each(column[`${i}`].Item, function (j) {
                        if (column[`${i}`].Item[`${j}`].ItemExtension.toLowerCase() != '.sydj') {
                            bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).ejDashboardViewer({
                                accessToken: this.accessToken,
                                serviceUrl: this.dashboardServiceUrl,
                                serverUrl: this.dashboardServerUrl,
                                _enableHyperLinkOnErrorMessage: false,
                                cdnFilePath: this.isUseCdn ? this.cdnLink + '/scripts/viewer' : '',
                                dashboardPath: column[`${i}`].Item[`${j}`].Path,
                                _itemId: column[`${i}`].Item[`${j}`].ItemId,
                                reportName: '',
                                reportDescription: '',
                                enableExport: true,
                                enablePrint: false,
                                actionBegin: function (args) {
                                    if (args.eventType == 'beforeNavigate') {
                                        this.hasWidgetLink = true;
                                    }
                                },
                                localeSettings: {
                                    resourcePath: ''
                                },
                                enableWidgetMode: column[`${i}`].Item[`${j}`].Id == null ? false : true,
                                filterParameters: column[`${i}`].Item[`${j}`].QueryString,
                                showTab: column[`${i}`].Item[`${j}`].TabId == null ? true : false,
                                widgetModeSettings: {
                                    name: '',
                                    id: column[`${i}`].Item[`${j}`].Id == null ? '' : column[`${i}`].Item[`${j}`].Id,
                                    title: column[`${i}`].Item[`${j}`].Name
                                },
                                _selectedTabGuid: column[`${i}`].Item[`${j}`].TabId == null ? '' : column[`${i}`].Item[`${j}`].TabId,
                                afterWidgetRender: bbEmbed.proxy(function (args, param) {
                                    if (param.data.controlType.toLowerCase() == 'card') {
                                        if (!bbEmbed('#widget_' + (i + 1) + '_' + (j + 1) + ' .e-control-heading span').hasClass('e-control-title')) {
                                            bbEmbed('#widget_' + (i + 1) + '_' + (j + 1) + ' .e-control-heading').text(args[`${i}`].Item[`${j}`].Name);
                                        }
                                    }
                                    if (args[`${i}`].Item[`${j}`].IsActive && !args[`${i}`].Item[`${j}`].IsHavingPermission) {
                                        bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).find('.bbi-dbrd-control').remove();
                                        bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).find('.bbi-dbrd-control-container').append('<div class="no-permission"><span class="message">You do not have permission to view this widget.</span></div>');
                                    }
                                    else if (!args[`${i}`].Item[`${j}`].IsActive && !args[`${i}`].Item[`${j}`].IsHavingPermission) {
                                        bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).find('.bbi-dbrd-control').remove();
                                        bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).find('.bbi-dbrd-control-container').append('<div class="no-permission"><span class="message">This widget has been deleted.</span></div>');
                                    }
                                    if (args[`${i}`].Item[`${j}`].IsActive && args[`${i}`].Item[`${j}`].IsHavingPermission && args[`${i}`].Item[`${j}`].QueryString != null) {
                                        const currentElement = bbEmbed('#widget_' + (i + 1) + '_' + (j + 1));
                                        currentElement.find('#filter-info').parent().append('<div class="filter-overview"><span id="heading">Applied Filters</span><div id="outer-div"><div id="scroller-content"><div id="applied-filters-container"></div></div></div></div>');
                                        //const filtersDom = buildAppliedFiltersDom(parsedQueryFilter);
                                        //currentElement.find(".filter-overview #applied-filters-container").append(filtersDom);
                                        if (currentElement.find('.filter-overview #applied-filters-container').height() > 180) {
                                            currentElement.find('.filter-overview #scroller-content').BoldBIDashboardScroller({
                                                height: 180,
                                                width: 248,
                                                scrollerSize: 9
                                            });
                                        }
                                        currentElement.find('.filter-overview').addClass('display-none');
                                    }
                                }, this, column),
                                beforeWidgetIconRendered: bbEmbed.proxy(function (args, event) {
                                    if (event.widgetInformation.Name.toLowerCase() != 'widget not configured') {
                                        if (!window.IsMobile) {
                                            if (event.widgetInformation.Name.toLowerCase() != 'card') {
                                                bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).data('ejDashboardViewer').model.size.height = '400px';
                                            }
                                            else {
                                                bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).data('ejDashboardViewer').model.size.height = '250px';
                                            }
                                        }
                                        else {
                                            bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).data('ejDashboardViewer').model.size.height = '250px';
                                        }
                                    }
                                    else {
                                        bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).data('ejDashboardViewer').model.size.height = '200px';
                                        bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).find('.bbi-dbrd-control-container').append('<div class="no-permission"><span class="message">This widget has been deleted.</span></div>');
                                    }
                                    if (event.iconsinformation.length > 0 && event.iconsinformation[0].classname == 'bbi-dbrd-link-enable') {
                                        event.iconsinformation[0].margintop = '1px';
                                    }
                                    if (!window.IsMobile) {
                                        event.iconsinformation.unshift({ 'classname': 'su su-delete unpin', 'name': 'Unpin Widget', 'datatooltip': 'Unpin Widget', 'marginright': '-18px', 'margintop': '4px' });
                                    }
                                    const addWidgetIcons = args[`${i}`].Item[`${j}`].IsActive && args[`${i}`].Item[`${j}`].IsHavingPermission && event.widgetInformation.Name.toLowerCase() != 'widget not configured';
                                    if (addWidgetIcons) {
                                        event.iconsinformation.unshift({ 'classname': 'su su-maximize unpin', 'name': 'Maximize Widget', 'datatooltip': 'Maximize Widget', 'marginright': '-18px', 'margintop': '4px' });
                                        event.iconsinformation.unshift({ 'classname': 'su su-open-link-newtab unpin', 'name': 'Go to Dashboard', 'datatooltip': 'Go to Dashboard', 'marginright': '-18px', 'margintop': '4px' });
                                    }
                                    if (addWidgetIcons && args[`${i}`].Item[`${j}`].QueryString != null) {
                                        event.iconsinformation.unshift({ 'id': 'filter-info', 'classname': 'su su-info unpin', 'name': 'Applied Filters', 'datatooltip': 'View Applied Filters', 'margintop': '4px', 'marginright': '0px' });
                                    }
                                    bbEmbed('#widget-container').show();
                                    //hideWaitingPopup('content-area');
                                    const data = bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).ejDashboardViewer();
                                    data.resize();
                                }, this, column),
                                dashboardCreated: function () {
                                    const href = bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).attr('data-dashboardurl');
                                    bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).find('.su-open-link-newtab').wrap(bbEmbed('<a class="redirect" href="' + href + '" target="_blank">'));
                                },
                                onMenuIconClick: function (information) {
                                    if (typeof (information.name) != 'undefined' && information.name.toLowerCase() == 'unpin widget') {
                                        //ShowWaitingProgress('#content-area', 'show');
                                        const column = information.target.parents('ul').data('column-id');
                                        const position = information.target.parents('li').index() + 1;
                                        this.unPinItem(column, position, information.event);
                                    }
                                    else if (typeof (information.name) != 'undefined' && information.name.toLowerCase() == 'maximize widget') {
                                        //parent.bbEmbed('#maximize').removeClass('display-none');
                                        //const control = parent.bbEmbed('#' + currentElement).data('ejDashboardViewer').getWidgetDataByReportName(information.widgetId);
                                        //maximizeWidget(header, control, information.event, information.serviceUrl, information.dashboardPath);
                                    }
                                    else if (typeof (information.name) != 'undefined' && information.name.toLowerCase() == 'applied filters') {
                                        const currentElement = bbEmbed(information.event.target).parent().find('.filter-overview');
                                        currentElement.toggleClass('display-none');
                                        bbEmbed('.filter-overview').not(currentElement).addClass('display-none');
                                        information.event.preventDefault();
                                    }
                                }
                            });
                        }
                        else {
                            const pinboardIdName = that.embedOptions.embedContainerId + '_pinBoard_' + (i + 1) + '_' + (j + 1);
                            bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).append('<div class="pinWidget" style="height:calc(100% - 5px);width:calc(100% - 25px);overflow: hidden !important;" id="' + pinboardIdName + '"><div id="' + pinboardIdName + '_embeddedbi" class="pinBoardDbrd"></div ></div>');
                            that.pinBoardRendered = false;
                            that.pinboardIds.push({ 'widgetId': column[`${i}`].Item[`${j}`].Id, 'pinboardContainerId': pinboardIdName });
                            that.pinboardDetails[that.pinboardDetails.length] = that.authToken ? column[`${i}`].Item[`${j}`] : column[`${i}`].Item[`${j}`].WidgetDetails;
                            if (column[`${i}`].Item[`${j}`].IsActive && !column[`${i}`].Item[`${j}`].IsHavingPermission) {
                                bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).find('iframe').remove();
                                bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).append('<div class="no-permission"><span class="message">You do not have permission to view this widget.</span></div>');
                            }
                            else if (!column[`${i}`].Item[`${j}`].IsActive && !column[`${i}`].Item[`${j}`].IsHavingPermission) {
                                bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).find('iframe').remove();
                                bbEmbed('#widget_' + (i + 1) + '_' + (j + 1)).append('<div class="no-permission"><span class="message">This widget has been deleted.</span></div>');
                            }
                        }
                    });
                    bbEmbed('#widget-container').show();
                }
                else {
                    bbEmbed('#widget-container').show();
                }
            });
            this.enableSorting();
            this.setListMinimumHeight();
        }
        else if (itemDetail.ItemType.toLowerCase() == 'dashboard') {
            const column = itemDetail.ColumnInfo.Column;
            bbEmbed('#dashboard_1_1').css({ 'height': bbEmbed(window).height() - bbEmbed('#header-area').outerHeight() - bbEmbed('#base-footer-div').outerHeight() - bbEmbed('#homepage-header').outerHeight() - 30, 'width': bbEmbed('#content-area').width() - 10 });
            if (column[0].Item[0].IsActive && column[0].Item[0].IsHavingPermission && column[0].Item[0].ItemExtension.toLowerCase() != '.sydj') {
                bbEmbed('#dashboard_1_1').ejDashboardViewer({
                    // accessToken: accessToken,
                    // serviceUrl: dashboardServiceUrl,
                    // serverUrl: dashboardServerUrl,
                    // _enableHyperLinkOnErrorMessage: false,
                    // cdnFilePath: isUseCdn ? cdnLink + "/scripts/viewer" : "",
                    dashboardPath: itemDetail.ColumnInfo.Column[0].Item[0].Path,
                    _itemId: itemDetail.ColumnInfo.Column[0].Item[0].ItemId,
                    reportName: '',
                    reportDescription: '',
                    enableExport: true,
                    enablePrint: false,
                    showGetLinkIcon: false,
                    localeSettings: {
                        resourcePath: ''
                    },
                    interactionSettings: {
                        allowHistoryMaintenance: false,
                        handleHistoryEvent: false
                    },
                    enableWidgetMode: false,
                    filterParameters: itemDetail.ColumnInfo.Column[0].Item[0].QueryString,
                    showTab: itemDetail.ColumnInfo.Column[0].Item[0].TabId != null ? false : true,
                    _selectedTabGuid: itemDetail.ColumnInfo.Column[0].Item[0].TabId != null ? itemDetail.ColumnInfo.Column[0].Item[0].TabId : '',
                    beforeControlMenuOpen: function (e) {
                        e.menuData.splice(1, 1);
                    },
                    onTabSelectionFailure: 'OnFailtoLoadChildDashboard',
                    beforeContextMenuOpen: function (e) {
                        const removeByAttr = function (arr, attr, value) {
                            let i = arr.length;
                            while (i--) {
                                if (arr[`${i}`] && Object.prototype.hasOwnProperty.call(arr[`${i}`], attr) && (arguments.length > 2 && arr[`${i}`][`${attr}`] == value)) {
                                    arr.splice(i, 1);
                                }
                            }
                            return arr;
                        };
                        removeByAttr(e.menuData, 'text', 'Export');
                    }
                });
            }
            else {
                if (!column[0].Item[0].IsActive) {
                    bbEmbed('#dashboard_1_1').append('<div class="no-permission"><span class="message">This dashboard has been deleted.</span></div>');
                }
                else if (column[0].Item[0].IsActive && !column[0].Item[0].IsHavingPermission) {
                    bbEmbed('#dashboard_1_1').append('<div class="no-permission"><span class="message">You do not have permission to view this dashboard.</span></div>');
                }
                else if (column[0].Item[0].IsActive && column[0].Item[0].IsHavingPermission && column[0].Item[0].ItemExtension.toLowerCase() == '.sydj') {
                    bbEmbed('#dashboard_1_1').append('<div class="no-permission"><span class="message">Currently this dashboard is not supported.</span></div>');
                }
            }
            bbEmbed('#widget-container').show();
            //hideWaitingPopup("content-area");
        }
    }
    _addWidgetInPinboard(itemDetails) {
        const ulElement = bbEmbed('#widget-container').find('ul:first');
        if (bbEmbed('#widget-container').find('ul:first li').length == 1 && bbEmbed('#widget-container').find('ul:first li').hasClass('empty')) {
            bbEmbed('#widget-container').find('ul:first li').remove();
        }
        const ulElementListLength = bbEmbed('#widget-container').find('ul:first li').length;
        const column = itemDetails.ColumnInfo.Column[0];
        const item = column.Item[0].Id == null ? '/bi/' + this.siteIdentifier + '/widgets/widgets' : '/bi/' + this.siteIdentifier + '/dashboards';
        const itemName = column.Item[0].Name;
        const widgetType = column.Item[0].WidgetType;
        let height = 0;
        if (widgetType != null && (widgetType.includes('Card') || widgetType.includes('Image'))) {
            height = 250;
        }
        else {
            height = 400;
        }
        const queryString = column.Item[0].QueryString != null ? column.Item[0].QueryString : '';
        const href = column.Item[0].TabId == null ? (item + '/' + column.Item[0].ItemId + '/' + (column.Item[0].Id != null ? (column.Item[0].CategoryName + '/') : '') + column.Item[0].ItemName + (queryString != '' ? '?' + queryString : queryString)) : (item + '/' + column.Item[0].ItemId + '/' + (column.Item[0].Id != null ? (column.Item[0].CategoryName + '/') : '') + column.Item[0].ItemName + '?tab=' + column.Item[0].TabId + (queryString != '' ? '&' + queryString : queryString));
        const deleteIconDiv = this.embedOptions.pinboardSettings.enableUnpinWidget || this.embedOptions.pinboardSettings.enableUnpinWidget === undefined ? '<div id="widget-icons"><i class="items unpin-widget su su-delete" data-bs-toggle="tooltip" data-original-title="Unpin Widget"  style="color: black;" /></div>' : '';
        bbEmbed(ulElement).prepend('<li class="list-item"><div class="widget" id=widget_' + 1 + '_' + (ulElementListLength + 1) + ' data-dashboardurl="' + href + '" style="height: ' + height + 'px;width:100%;background:#fff;"><div class="widget-sortable" style="width:100%;float:left;display:block;height:0px"><div style="height:100%;width:100%;cursor:move;"><div id="item-name">' + itemName + '</div>' + deleteIconDiv + '</div></div></div></li>');
        const pinboardIdName = this.embedOptions.embedContainerId + '_pinBoard_1' + '_' + (ulElementListLength + 1);
        bbEmbed('#widget_1' + '_' + (ulElementListLength + 1)).append('<div class="pinWidget" style="height:calc(100% - 5px);width:calc(100% - 25px);overflow: hidden !important;" id="' + pinboardIdName + '"><div id="' + pinboardIdName + '_embeddedbi" class="pinBoardDbrd"></div ></div>');
        this.pinBoardRendered = false;
        this.pinboardIds.push({ 'widgetId': column.Item[0].Id, 'pinboardContainerId': pinboardIdName });
        this.loadWidget(column.Item[0].Id, column.Item[0].ItemId);
        this.enableSorting();
        this.setListMinimumHeight();
        this._removeElementsClass(this.embedOptions.embedContainerId, '.preloader-wrap', 'viewer-blue-loader');
    }
    _tabSelected() {
        if (typeof ejdashboard !== 'undefined' && ejdashboard.base && typeof ejdashboard.base.registerLicense === 'function') {
            const containerName = window.bbEmbed('.parent-multitab-dbrd').children().attr('id');
            for (let i = 0; i < window.bbEmbed('#' + containerName + ' .e-toolbar-item').length; i++) {
                window.bbEmbed('.e-content').find('#e-content-' + containerName + '_' + i).attr('style', 'display:block !important');
                if (window.bbEmbed('#' + containerName + ' .e-toolbar-item.e-active').children().attr('aria-controls') == 'e-content-' + containerName + '_' + i) {
                    this._handleTabSelected(containerName, i);
                }
                else {
                    window.bbEmbed(window.bbEmbed('.e-content').find('#e-content-' + containerName + '_' + i).children()).css({ 'display': 'block', 'position': 'absolute', 'left': window.bbEmbed('.e-content.e-lib.e-touch').width() * (i + 1) });
                }
            }
        }
        else {
            const containerName = window.bbEmbed('.multitab-dbrd').attr('id');
            for (let i = 0; i < window.bbEmbed('#' + containerName + ' .e-toolbar-item').length; i++) {
                window.bbEmbed('.e-content').find('#e-content-' + containerName + '_' + i).attr('style', 'display:block !important');
                if (window.bbEmbed('#' + containerName + ' .e-toolbar-item.e-active').attr('aria-controls') == 'e-content-' + containerName + '_' + i) {
                    this._handleTabSelected(containerName, i);
                }
                else {
                    window.bbEmbed(window.bbEmbed('.e-content').find('#e-content-' + containerName + '_' + i).children()).css({ 'display': 'block', 'position': 'absolute', 'left': window.bbEmbed('.e-content.e-lib.e-touch').width() * (i + 1) });
                }
            }
        }
    }
    _handleTabSelected(containerName, i) {
        window.bbEmbed(window.bbEmbed('.e-content').find('#e-content-' + containerName + '_' + i).children()).css({ 'display': 'block', 'position': 'absolute', 'left': 0 });
        const dbrdInstance = window.bbEmbed('#' + window.bbEmbed(window.bbEmbed('.e-content').find('#e-content-' + containerName + '_' + i).children()).children().attr('id')).data('BoldBIDashboardDesigner');
        if (dbrdInstance == null || dbrdInstance == undefined) {
            const dashboardId = window.bbEmbed('.e-content').find('#e-content-' + containerName + '_' + i).children().attr('id').split('_')[1];
            const response = {
                Apistatus: true,
                Data: this.dashboardDetails[`${dashboardId}`],
                Status: true
            };
            this._renderDashboard(response);
        }
    }
    _isAIDepdencyLoaded(that) {
        if (that.embedOptions.mode == BoldBI.Mode.AIAssistant && window.bbEmbed instanceof Function && typeof window.BoldBIAI !== 'undefined' && window.BoldBIAI.UnifiedAIAgent) {
            if (that.embedOptions.token || that.embedOptions.embedToken) {
                that.tokenResponse = {
                    ItemDetail: {
                        IsPublic: false,
                        Name: "AIAssitant"
                    }
                };
                that._renderDashboard({ Apistatus: true, Data: that.tokenResponse, Status: true });
            }
            else {
                that._getAuthorizationToken();
            }
        }
        else {
            setTimeout(that._isAIDepdencyLoaded, 500, that);
        }
    }
    _isDependencyLoaded(that, dashboardId) {
        var _a, _b, _c, _d;
        const eager = (((_b = (_a = that.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.earlyFeedback) === true || ((_d = (_c = that.embedOptions.settings) === null || _c === void 0 ? void 0 : _c.viewer) === null || _d === void 0 ? void 0 : _d.bundleOptimization) === true) && that.embedOptions.mode === BoldBI.Mode.View && !that.embedOptions.enableDomainMasking && that._shouldRenderComponent() && !that.isWidgetMode && !that.isMultipleWidgetMode;
        if (!that.optimizedAssetPending && that._areViewerDependenciesReady() && (!eager || (!that.failedDependencyScript && that.pendingDependencyScripts.size === 0))) {
            that._cancelDependencyWait();
            if (!that.IsDependencyLoaded) {
                that.IsDependencyLoaded = true;
            }
            if (that.embedOptions.token || that.embedOptions.embedToken) {
                that.authToken = that.embedOptions.token ? that.embedOptions.token : that.embedOptions.embedToken;
                if (that.embedOptions.token && that.embedOptions.isPublicDashboard || (that.embedOptions.embedToken && that.embedOptions.mode != BoldBI.Mode.Design && that.embedOptions.mode != BoldBI.Mode.Connection && that.embedOptions.mode != BoldBI.Mode.DataSource && !that.embedOptions.isMultiTabDashboard && !that.widgetName && !that.embedOptions.viewId && !that.embedOptions.pinboardName && !that.editIgnore)) {
                    that.tokenResponse = {
                        dashboardVersion: that.embedOptions.customDashboardVersion,
                        ItemDetail: {
                            IsPublic: true,
                            Description: '',
                            Name: ''
                        }
                    };
                    that._renderDashboard({ Apistatus: true, Data: that.tokenResponse, Status: true });
                }
                else {
                    var token = that._validatetoken(that.authToken);
                    if (that.embedOptions.dashboardPath && !that.embedOptions.dashboardId) {
                        that._throwError(embeddingLocalization_1.errorMessages['DbrdPathTokenAPIError']);
                    }
                    else if (that.embedOptions.datasourceName && !that.embedOptions.datasourceId) {
                        that._throwError(embeddingLocalization_1.errorMessages['DataSourceTokenAPIError']);
                    }
                    else if (that.embedOptions.viewName && !that.embedOptions.viewId) {
                        that._throwError(embeddingLocalization_1.errorMessages['ViewNameTokenAPIError']);
                    }
                    else if ((that.isDashboardRendering && that.embedOptions.dashboardId) || (that.isPinboardRendering && that.embedOptions.pinboardName)) {
                        const apiUrl = that.isDashboardRendering ? that.dashboardServerApiUrl + '/v5.0/dashboards/' + that.embedOptions.dashboardId + '?canIgnorePublishDetails=true' : that.dashboardServerApiUrl + '/pinboard/' + that.embedOptions.pinboardName;
                        bbEmbed.ajax({
                            async: false,
                            type: 'GET',
                            url: apiUrl,
                            headers: {
                                'Authorization': token
                            },
                            contentType: 'application/json',
                            success: function (result) {
                                var _a;
                                if (result) {
                                    that.tokenResponse.dashboardVersion = result.Version;
                                    that.tokenResponse.CanWrite = (_a = result === null || result === void 0 ? void 0 : result.CanWrite) !== null && _a !== void 0 ? _a : false;
                                    const resultData = (that.isDashboardRendering && result.IsMultiDashboard && that.embedOptions.mode == BoldBI.Mode.Design) ? 'Designer embedding' : (that.isDashboardRendering && result.IsMultiDashboard) ? result.TabDetail : (that.isPinboardRendering && result.Status) ? result.Data : that.tokenResponse;
                                    that._authorizeResponse = { Apistatus: true, Data: resultData, Status: true };
                                    if (resultData != 'Designer embedding' && that.embedOptions.mode != BoldBI.Mode.Design) {
                                        that._renderDashboard({ Apistatus: true, Data: resultData, Status: true });
                                    }
                                    else if (resultData != 'Designer embedding' && that.embedOptions.mode == BoldBI.Mode.Design) {
                                        if (result.CanWrite) {
                                            that._renderDashboard({ Apistatus: true, Data: resultData, Status: true });
                                        }
                                        else {
                                            that._throwError(embeddingLocalization_1.errorMessages['InvalidEditAccess']);
                                        }
                                    }
                                    else {
                                        that._throwError(embeddingLocalization_1.errorMessages['NotRenderMultitabDashboard']);
                                    }
                                }
                                else {
                                    if (that.embedOptions.isMultiTabDashboard && that.embedOptions.embedToken && that.embedOptions.mode == BoldBI.Mode.Design) {
                                        that._throwError(embeddingLocalization_1.errorMessages['NotRenderMultitabDashboardForAnonymousUser']);
                                    }
                                    else if (that.embedOptions.embedToken && that.embedOptions.mode == BoldBI.Mode.Design) {
                                        that._throwError(embeddingLocalization_1.errorMessages['NotRenderDesignerForAnonymousUser']);
                                    }
                                    else {
                                        that._throwError(embeddingLocalization_1.errorMessages['DashboardNotAvailable']);
                                    }
                                }
                            },
                            error: function (jqXHR) {
                                if (jqXHR.status == 0) {
                                    that._throwError(embeddingLocalization_1.errorMessages['PageUnavailable']);
                                }
                                if (jqXHR.status == 401) {
                                    const isJwtToken = that._isJwtFormat(that.authToken);
                                    that._throwError(isJwtToken ? embeddingLocalization_1.errorMessages['InvalidAccessToken'] : embeddingLocalization_1.errorMessages['InvalidApiKey']);
                                }
                                else if (jqXHR.status == 404 && that.isDashboardRendering) {
                                    that._throwError(embeddingLocalization_1.errorMessages['InvalidDashboardID']);
                                }
                                else {
                                    that._throwError(embeddingLocalization_1.errorMessages['InvalidPinboardName']);
                                }
                            }
                        });
                    }
                    else if (that.isDashboardRendering && that.embedOptions.mode == BoldBI.Mode.Design && (that._isEmptyOrSpaces(that.embedOptions.dashboardId)) && (that._isEmptyOrSpaces(that.embedOptions.dashboardPath))) {
                        bbEmbed.ajax({
                            async: false,
                            type: 'POST',
                            url: that.dashboardServerApiUrl + '/v5.0/dashboards/drafts',
                            headers: {
                                'Authorization': token
                            },
                            contentType: 'application/json',
                            success: function (result) {
                                that.embedOptions.isdesignerdraft = true;
                                that.tokenResponse.draftItemID = result.Id;
                                that.tokenResponse.ItemDetail.Name = result.Name;
                                that.tokenResponse.CanWrite = true;
                                that._authorizeResponse = { Apistatus: true, Data: that.tokenResponse, Status: true };
                                that._renderDashboard({ Apistatus: true, Data: that.tokenResponse, Status: true });
                            },
                            error: function (jqXHR) {
                                if (jqXHR.status == 401) {
                                    const isJwtToken = that._isJwtFormat(that.authToken);
                                    that._throwError(isJwtToken ? embeddingLocalization_1.errorMessages['InvalidAccessToken'] : embeddingLocalization_1.errorMessages['InvalidApiKey']);
                                }
                                else if (jqXHR.status == 403) {
                                    that._throwError(embeddingLocalization_1.errorMessages['ProvideCreatePermission']);
                                }
                            }
                        });
                    }
                    else if (that.embedOptions.viewId && that.isDashboardViewRendering) {
                        bbEmbed.ajax({
                            async: false,
                            type: 'GET',
                            url: that.dashboardServerApiUrl + '/v5.0/dashboards/views/' + that.embedOptions.viewId,
                            headers: {
                                'Authorization': token
                            },
                            contentType: 'application/json',
                            success: function (result) {
                                that.embedOptions.dashboardSettings = that.embedOptions.dashboardSettings || {};
                                that.embedOptions.dashboardSettings.filterOverviewSettings = that.embedOptions.dashboardSettings.filterOverviewSettings || {};
                                that.embedOptions.settings = that.embedOptions.settings || {};
                                that.embedOptions.settings.viewer = that.embedOptions.settings.viewer || {};
                                that.embedOptions.settings.viewer.filterOverview = that.embedOptions.settings.viewer.filterOverview || {};
                                that.embedOptions.dashboardId = result.ItemId;
                                that.embedOptions.dashboardSettings.filterOverviewSettings.viewId = that.embedOptions.settings.viewer.filterOverview.viewId = that.embedOptions.viewId;
                                that.embedOptions.dashboardSettings.filterOverviewSettings.viewName = that.embedOptions.settings.viewer.filterOverview.ViewName = result.ViewName;
                                that.embedOptions.filterParameters = result.QueryString;
                                that._renderDashboard({ Apistatus: true, Data: that.tokenResponse, Status: true });
                            },
                            error: function (jqXHR) {
                                if (jqXHR.status == 401) {
                                    const isJwtToken = that._isJwtFormat(that.authToken);
                                    that._throwError(isJwtToken ? embeddingLocalization_1.errorMessages['InvalidAccessToken'] : embeddingLocalization_1.errorMessages['InvalidApiKey']);
                                }
                                else if (jqXHR.status == 400) {
                                    that._throwError(embeddingLocalization_1.errorMessages['InvalidViewID']);
                                }
                                else if (jqXHR.status == 404) {
                                    that._throwError(embeddingLocalization_1.errorMessages['ViewDetailsNotFound']);
                                }
                            }
                        });
                    }
                    else if (that.widgetName) {
                        const regex = /^(?:\{{0,1}(?:[0-9a-fA-F]){8}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){12}\}{0,1})$/;
                        const isGuidDbrd = regex.exec(that.widgetName);
                        if (/[a-zA-Z]/.test(that.widgetName) && /\d/.test(that.widgetName) && that.widgetName.includes("-") && !isGuidDbrd) {
                            that._throwError(embeddingLocalization_1.errorMessages['InvalidWidgetID']);
                        }
                        else if (!isGuidDbrd) {
                            that._throwError(embeddingLocalization_1.errorMessages['WidgetNameTokenAPIError']);
                        }
                        else {
                            that._renderDashboard({ Apistatus: true, Data: that.tokenResponse, Status: true });
                        }
                    }
                    else {
                        that._renderDashboard({ Apistatus: true, Data: that.tokenResponse, Status: true });
                    }
                }
            }
            else {
                that._getAuthorizationToken(dashboardId);
            }
        }
        else if (eager) {
            if (!that.dependencyWait) {
                const generation = that.dependencyWaitGeneration, owner = that.childContainer;
                that.dependencyWait = (0, dependency_readiness_1.waitForDependencyReadiness)(() => !that.optimizedAssetPending && that._areViewerDependenciesReady() && !that.failedDependencyScript && that.pendingDependencyScripts.size === 0, () => generation === that.dependencyWaitGeneration && owner && owner.isConnected && that.childContainer === owner && !that.failedDependencyScript, () => that._isDependencyLoaded(that, dashboardId), !that.unknownDependencyScript);
            }
        }
        else {
            setTimeout(that._isDependencyLoaded, 500, that);
        }
    }
    checkCompatibility() {
        this.deprecated = false;
        this.validateServerAndWrapperVersion();
    }
    validateServerAndWrapperVersion() {
        this.deprecationMessage('validateServerAndWrapperVersion');
        const that = this;
        if (that.embedOptions.environment == BoldBI.Environment.Enterprise) {
            bbEmbed.ajax({
                async: true,
                type: 'POST',
                url: that.dashboardServerApiUrl + '/server-version/get',
                contentType: 'application/json',
                success: function (result) {
                    console.log(that.embedSDKWrapperVersion === result.Data.split('.').slice(0, 2).join('.') ? embeddingLocalization_1.successMessages['MatchVersion'] : embeddingLocalization_1.errorMessages['NotMatchVersion']);
                }
            });
        }
        else {
            console.log(embeddingLocalization_1.errorMessages['EnsureServerOrSDKVersion']);
        }
    }
    _getDashboardInstance(embedChildId) {
        const ele = window.bbEmbed.call(this, '#' + (embedChildId ? embedChildId : this.childContainer.id))[0];
        if (ele) {
            return window.bbEmbed.data.call(this, ele, 'BoldBIDashboardDesigner');
        }
    }
    _checkWidgetList() {
        if (this.embedOptions.widgetList.length > 0 && !this.embedOptions.embedContainerId) {
            const error = embeddingLocalization_1.errorMessages['ErrorLoadMultipleWidget'];
            this.embedOptions.widgetList.forEach((widget) => {
                const containerId = widget.containerId;
                const errorMessage = '<div id="embedded-bi-error" style="display:table;height:100%;width:100%;"><div style="display: table-cell;vertical-align: middle;text-align: center;"><div style="display: inline-block;"><img src=' + this.errorImage + ' style="float: left"/><div style="float: left;margin-left: 10px;line-height: 20px;">BoldBI Embedded: ' + error + '</div></div>';
                document.getElementById(containerId).innerHTML = errorMessage;
            });
            return true;
        }
        else {
            this.embedOptions.widgetList = '';
            return false;
        }
    }
    _onBoldBIDashboardInstaceActionBegin(arg, embedContainerId) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s;
        if (this.isMultiTab && parseInt((_d = (_c = (_b = (_a = bbEmbed('.e-content .e-active')) === null || _a === void 0 ? void 0 : _a.attr('id')) === null || _b === void 0 ? void 0 : _b.split('_')) === null || _c === void 0 ? void 0 : _c.pop()) !== null && _d !== void 0 ? _d : '', 10) === 0) {
            const dashboardInstance = bbEmbed('.e-content .e-active').find('.bbembed-multitab-dbrd').data('BoldBIDashboardDesigner');
            if ((_e = dashboardInstance === null || dashboardInstance === void 0 ? void 0 : dashboardInstance.modules) === null || _e === void 0 ? void 0 : _e.themeHelper) {
                this.setDefaultTheme(dashboardInstance.modules.themeHelper.getBannerBackground(), dashboardInstance.modules.themeHelper.getBannerTextColor(), dashboardInstance.modules.themeHelper.getBannerIconColor());
            }
        }
        if (typeof (arg) != 'undefined') {
            switch (arg.eventType) {
                case 'renderLayout':
                    this._removeElementsClass(embedContainerId, '.preloader-wrap', 'viewer-blue-loader');
                    break;
                default:
                    break;
            }
        }
        // Hiding the Refresh Setting button in connection embedding.
        if (this.embedOptions.mode == BoldBI.Mode.Connection || this.embedOptions.mode == BoldBI.Mode.Design) {
            // Check if the style element already exists in the head
            const existingRefreshSettingsStyle = document.querySelector('style[data-id="hideRefreshSettingsButton"]');
            if (!existingRefreshSettingsStyle) {
                // If the style element doesn't exist, create a new one
                const style = document.createElement('style');
                style.type = 'text/css';
                style.setAttribute('data-id', 'hideRefreshSettingsButton');
                // Define the CSS rule to hide the refresh settings button
                const cssCode = '.bbi-dbrd-datasource-schedule { display: none !important }';
                style.appendChild(document.createTextNode(cssCode));
                document.head.appendChild(style);
            }
        }
        const serverFnc = window[this.actionBeginFn];
        if (serverFnc instanceof Function) {
            serverFnc.call(this, arg);
        }
        const clientFnc = window[this.embedOptions.events.onActionStart];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (this.embedOptions.events.onActionStart instanceof Function) {
            this.embedOptions.events.onActionStart.call(this, arg);
        }
        if (arg.eventType == 'dataSourceSaveAction') {
            this._onBoldBIBeforeDatasourceSaveAction(arg);
        }
        if (arg.eventType == 'filterInteraction') {
            const clientFnc = window[(_g = (_f = this.embedOptions.events) === null || _f === void 0 ? void 0 : _f.filters) === null || _g === void 0 ? void 0 : _g.beforeApply];
            if (clientFnc instanceof Function) {
                clientFnc.call(this, arg);
            }
            if (((_j = (_h = this.embedOptions.events) === null || _h === void 0 ? void 0 : _h.filters) === null || _j === void 0 ? void 0 : _j.beforeApply) instanceof Function) {
                (_l = (_k = this.embedOptions.events) === null || _k === void 0 ? void 0 : _k.filters) === null || _l === void 0 ? void 0 : _l.beforeApply.call(this, arg);
            }
        }
        if (arg.eventType == 'publishAsAction') {
            const clientFnc = window[(_o = (_m = this.embedOptions.events) === null || _m === void 0 ? void 0 : _m.designer) === null || _o === void 0 ? void 0 : _o.beforePublishDialogOpen];
            if (clientFnc instanceof Function) {
                clientFnc.call(this, arg);
            }
            if (((_q = (_p = this.embedOptions.events) === null || _p === void 0 ? void 0 : _p.designer) === null || _q === void 0 ? void 0 : _q.beforePublishDialogOpen) instanceof Function) {
                (_s = (_r = this.embedOptions.events) === null || _r === void 0 ? void 0 : _r.designer) === null || _s === void 0 ? void 0 : _s.beforePublishDialogOpen.call(this, arg);
            }
        }
    }
    _onBoldBIDashboardInstaceActionComplete(arg) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s;
        const that = this;
        let data;
        const serverFnc = window[this.actionCompleteFn];
        if (!this._isNullOrUndefined(arg.data)) {
            if (arg.data.event == 'createConnection') {
                this.embedOptions.datasourceId = arg.data.source.data;
                this.embedOptions.mode = BoldBI.Mode.DataSource;
                this.isNewConnection = true;
                if (that.authToken) {
                    that._renderDashboard({ Apistatus: true, Data: this.tokenResponse, Status: true });
                }
                else if (!that._isEmptyOrSpaces(that.embedOptions.authorizationServer.url)) {
                    this._getAuthorizationToken();
                }
                else {
                    data = {
                        'embed_datasource_id': that.embedOptions.datasourceId,
                        'embed_mode': that.embedOptions.mode
                    };
                    bbEmbed.ajax({
                        async: false,
                        type: 'POST',
                        url: that.dashboardServerApiUrl + this.embedGetDetailsEndPoint,
                        headers: {
                            'Authorization': 'Bearer ' + that.accessToken
                        },
                        data: JSON.stringify(data),
                        contentType: 'application/json',
                        success: bbEmbed.proxy(that._renderDashboard, that)
                    });
                }
            }
            if (arg.data.event == 'cancelDataSource') {
                this.embedOptions.mode = BoldBI.Mode.Connection;
                if (that.authToken) {
                    that._renderDashboard({ Apistatus: true, Data: this.tokenResponse, Status: true });
                }
                else if (!that._isEmptyOrSpaces(that.embedOptions.authorizationServer.url)) {
                    this._getAuthorizationToken();
                }
                else {
                    data = {
                        'embed_mode': that.embedOptions.mode
                    };
                    bbEmbed.ajax({
                        async: false,
                        type: 'POST',
                        url: that.dashboardServerApiUrl + this.embedGetDetailsEndPoint,
                        headers: {
                            'Authorization': 'Bearer ' + that.accessToken
                        },
                        data: JSON.stringify(data),
                        contentType: 'application/json',
                        success: bbEmbed.proxy(that._renderDashboard, that)
                    });
                }
            }
        }
        const editEnabled = typeof ((_a = this.embedOptions.dashboardSettings) === null || _a === void 0 ? void 0 : _a.edit) === 'boolean' ? (_b = this.embedOptions.dashboardSettings) === null || _b === void 0 ? void 0 : _b.edit : (_e = (_d = (_c = this.embedOptions.settings) === null || _c === void 0 ? void 0 : _c.viewer) === null || _d === void 0 ? void 0 : _d.edit) !== null && _e !== void 0 ? _e : false;
        if (arg.eventType == 'dashboardRendered' && editEnabled) {
            const editIcon = document.querySelector('[data-name="editdashboard"]');
            if (editIcon) {
                editIcon.removeAttribute('disabled');
                editIcon.classList.remove('disabled');
                editIcon.style.pointerEvents = 'auto';
                editIcon.style.opacity = '1';
            }
        }
        if (this.pinboardIds.length > 0 && arg.eventType === 'renderWidget') {
            const controlHeaderWrapper = arg.source.element.find('.bbi-dbrd-control-header .bbi-dbrd-control-title-wrapper');
            if (controlHeaderWrapper.length === 0) {
                arg.source.element.parents('.widget').find('#widget-icons').css('margin-top', '8px');
                if (arg.source.element.attr('data-name').toLowerCase().includes('card')) {
                    arg.source.element.find('.bbi-dbrd-control').css('top', '20px');
                }
            }
            else {
                arg.source.element.find('.bbi-dbrd-control-header').css('margin-left', '-8px');
                arg.source.element.find('.bbi-dbrd-control-title-wrapper').css('margin-left', '8px');
            }
        }
        if (arg.eventType == 'interactionCompleted') {
            data = {
                filterData: this._getFilterData(arg.source.data.encryptedData),
                data: arg
            };
            const clientFnc = window[(_g = (_f = this.embedOptions.events) === null || _f === void 0 ? void 0 : _f.filters) === null || _g === void 0 ? void 0 : _g.onInteraction];
            if (clientFnc instanceof Function) {
                clientFnc.call(this, data);
            }
            if (((_j = (_h = this.embedOptions.events) === null || _h === void 0 ? void 0 : _h.filters) === null || _j === void 0 ? void 0 : _j.onInteraction) instanceof Function) {
                (_l = (_k = this.embedOptions.events) === null || _k === void 0 ? void 0 : _k.filters) === null || _l === void 0 ? void 0 : _l.onInteraction.call(this, arg);
            }
        }
        else {
            if (serverFnc instanceof Function) {
                serverFnc.call(this, arg);
            }
            const clientFnc = window[this.embedOptions.events.onActionComplete];
            if (clientFnc instanceof Function) {
                clientFnc.call(this, arg);
            }
            if (this.embedOptions.events.onActionComplete instanceof Function) {
                this.embedOptions.events.onActionComplete.call(this, arg);
            }
        }
        if (arg.eventType == 'filterInteraction') {
            const clientFnc = window[(_o = (_m = this.embedOptions.events) === null || _m === void 0 ? void 0 : _m.filters) === null || _o === void 0 ? void 0 : _o.afterApply];
            if (clientFnc instanceof Function) {
                clientFnc.call(this, arg);
            }
            if (((_q = (_p = this.embedOptions.events) === null || _p === void 0 ? void 0 : _p.filters) === null || _q === void 0 ? void 0 : _q.afterApply) instanceof Function) {
                (_s = (_r = this.embedOptions.events) === null || _r === void 0 ? void 0 : _r.filters) === null || _s === void 0 ? void 0 : _s.afterApply.call(this, arg);
            }
        }
        if (arg.eventType == 'dataSourceSaveAction' && JSON.parse(arg.schema.schema).length > 0) {
            this._onBoldBIAfterDatasourceSaveAction(arg);
        }
        if (arg.eventType == 'Save') {
            this._authorizeResponse.Data.ItemDetail.Name = arg.data.dashboardName;
            const itemLocation = this._authorizeResponse.Data.ItemDetail.ItemLocation;
            if (!this.authToken) {
                this._authorizeResponse.Data.ItemDetail.ItemLocation = itemLocation.replace(/\/\d+$/, '/' + arg.data.version);
            }
            else {
                this._authorizeResponse.Data.dashboardVersion = arg.data.version;
            }
        }
        if (arg.eventType == 'SaveAs') {
            this._authorizeResponse.Data.ItemDetail.Id = arg.data.dashboardId;
            this._authorizeResponse.Data.ItemDetail.Name = arg.data.dashboardName;
            if (!this.authToken) {
                this._authorizeResponse.Data.ItemDetail.ItemLocation = arg.data.dashboardId + '/' + arg.data.version;
            }
            else {
                this._authorizeResponse.Data.dashboardVersion = arg.data.version;
            }
            this.embedOptions.dashboardId = arg.data.dashboardId;
        }
    }
    _onBoldBIDashboardInstaceReportOpen(arg) {
        const serverFnc = window[this.reportOpenedFn];
        if (serverFnc instanceof Function) {
            serverFnc.call(this, arg);
        }
        const clientFnc = window[this.embedOptions.reportOpened];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (this.embedOptions.reportOpened instanceof Function) {
            this.embedOptions.reportOpened.call(this, arg);
        }
    }
    _onBoldBIDashboardInstanceNavigateToDashboard(arg) {
        var _a, _b;
        this._initializeDashboardContainer();
        this.embedOptions.mode = BoldBI.Mode.View;
        this.embedOptions.dashboardSettings.edit = this.editIgnore;
        if ((_b = (_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.edit) {
            this.embedOptions.settings.viewer.edit = this.editIgnore;
        }
        this._authorizeResponse.Data.ItemDetail.Name = arg.PublishName;
        if (this.embedOptions.isdesignerdraft && this.authToken) {
            this._authorizeResponse.Data.ItemDetail.Id = arg.PublishId;
            this._authorizeResponse.Data.dashboardVersion != "0" ? this._authorizeResponse.Data.dashboardVersion : 1;
            this.embedOptions.dashboardId = arg.PublishId;
        }
        this._renderDashboard(this._authorizeResponse);
        const serverFnc = window[this.performNavigateDashboardFn];
        if (serverFnc instanceof Function) {
            serverFnc.call(this, arg);
        }
        const clientFnc = window[this.embedOptions.performNavigateToDashboard];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (this.embedOptions.performNavigateToDashboard instanceof Function) {
            this.embedOptions.performNavigateToDashboard.call(this, arg);
        }
    }
    _onBoldBIBeforeDatasourceSaveAction(arg) {
        var _a, _b, _c, _d, _e, _f;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.datasource) === null || _b === void 0 ? void 0 : _b.beforeSave];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.datasource) === null || _d === void 0 ? void 0 : _d.beforeSave) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.datasource) === null || _f === void 0 ? void 0 : _f.beforeSave.call(this, arg);
        }
    }
    _onBoldBIAfterDatasourceSaveAction(arg) {
        var _a, _b, _c, _d, _e, _f;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.datasource) === null || _b === void 0 ? void 0 : _b.afterSave];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.datasource) === null || _d === void 0 ? void 0 : _d.afterSave) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.datasource) === null || _f === void 0 ? void 0 : _f.afterSave.call(this, arg);
        }
    }
    _onBoldBIDashboardBeforeBannerIconRender(arg, itemDetails) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2;
        var isDynamicTranslatorAdded = false;
        var isSummarizationAdded = false;
        this.isEditGroupSeparatorEnabled = false;
        if (arg.iconsinformation.find((group) => group.groupId === 'Summarize')) {
            var summarizeGroup = arg.iconsinformation.shift();
            isSummarizationAdded = true;
        }
        const themeGroup = arg.iconsinformation.shift();
        if (arg.iconsinformation.find((group) => group.groupId === 'translatorgroup')) {
            var translatorGroup = arg.iconsinformation.shift();
            isDynamicTranslatorAdded = true;
        }
        const filterOverviewOption = arg.iconsinformation.shift();
        const refreshGroup = arg.iconsinformation.shift();
        if (!this.dashboardWidgetExports.dashboard.showMoreOption || !this.dashboardWidgetExports.dashboard.showExport && !this.dashboardWidgetExports.dashboard.showMetrics || (!this.dashboardWidgetExports.export.excel && !this.dashboardWidgetExports.export.image && !this.dashboardWidgetExports.export.pdf && !this.dashboardWidgetExports.export.csv && !this.dashboardWidgetExports.dashboard.showMetrics)) {
            arg.iconsinformation = this._arraySlice(arg.iconsinformation, 'groupName', 'Option');
        }
        const dashboardParameter = typeof ((_a = this.embedOptions.dashboardSettings) === null || _a === void 0 ? void 0 : _a.showDashboardParameter) === 'boolean' ? this.embedOptions.dashboardSettings.showDashboardParameter : (_d = (_c = (_b = this.embedOptions.settings) === null || _b === void 0 ? void 0 : _b.viewer) === null || _c === void 0 ? void 0 : _c.dashboardParameter) !== null && _d !== void 0 ? _d : true;
        if (dashboardParameter == false) {
            for (let i = filterOverviewOption.items.length - 1; i >= 0; i--) {
                if (!this._isNullOrUndefined(filterOverviewOption.items[`${i}`]) && filterOverviewOption.items[`${i}`][0].dataset['name'] == 'dashboardparameters') {
                    filterOverviewOption.items.splice(i, 1);
                }
            }
        }
        const refreshEnabled = typeof ((_e = this.embedOptions.dashboardSettings) === null || _e === void 0 ? void 0 : _e.showRefresh) === 'boolean' ? (_f = this.embedOptions.dashboardSettings) === null || _f === void 0 ? void 0 : _f.showRefresh : (_j = (_h = (_g = this.embedOptions.settings) === null || _g === void 0 ? void 0 : _g.viewer) === null || _h === void 0 ? void 0 : _h.refresh) !== null && _j !== void 0 ? _j : true;
        if (!refreshEnabled) {
            refreshGroup.items.splice(0, 1);
        }
        const serverFnc = window[this.beforeBannerIconRenderFn];
        const fullScreenEnabled = typeof ((_k = this.embedOptions.dashboardSettings) === null || _k === void 0 ? void 0 : _k.enableFullScreen) === 'boolean' ? (_l = this.embedOptions.dashboardSettings) === null || _l === void 0 ? void 0 : _l.enableFullScreen : (_p = (_o = (_m = this.embedOptions.settings) === null || _m === void 0 ? void 0 : _m.viewer) === null || _o === void 0 ? void 0 : _o.fullScreen) !== null && _p !== void 0 ? _p : false;
        if (fullScreenEnabled) {
            const refreshAndFullScreen = {
                groupId: 'refresh-fullscreen',
                groupName: 'Refresh & FullScreen',
                enableGroupSeperator: true,
                items: [
                    this._createBannerIcon('<div/>', 'dashboard-refresh', 'e-dbrd-banner-refresh', 'Refresh', 'refreshdashboard', true, false, { 'display': 'none', 'font-size': '14px' }),
                    this._createBannerIcon('<div/>', 'dashboard-fullscreen', this.isFullscreen ? 'su su-minimize' : 'su su-maximize-1', 'Fullscreen', 'fullscreen', true, false, { 'font-size': '14px' })
                ]
            };
            arg.iconsinformation.unshift(refreshAndFullScreen);
        }
        const editEnabled = typeof ((_q = this.embedOptions.dashboardSettings) === null || _q === void 0 ? void 0 : _q.edit) === 'boolean' ? (_r = this.embedOptions.dashboardSettings) === null || _r === void 0 ? void 0 : _r.edit : (_u = (_t = (_s = this.embedOptions.settings) === null || _s === void 0 ? void 0 : _s.viewer) === null || _t === void 0 ? void 0 : _t.edit) !== null && _u !== void 0 ? _u : false;
        if (editEnabled && (((_v = itemDetails === null || itemDetails === void 0 ? void 0 : itemDetails.ItemDetail) === null || _v === void 0 ? void 0 : _v.CanWrite) || (itemDetails === null || itemDetails === void 0 ? void 0 : itemDetails.CanWrite))) {
            this.isEditGroupSeparatorEnabled = true;
            const editIcon = this._createBannerIcon('<a/>', 'dashboard-edit', 'su su-edit', 'Edit', 'editdashboard', true, false, { 'font-size': '13px', 'padding-left': '7px' }, '');
            const editAndShare = {
                groupId: 'edit-share',
                groupName: 'Edit & Share',
                items: [
                    editIcon
                ]
            };
            editAndShare.enableGroupSeperator = !fullScreenEnabled;
            arg.iconsinformation.unshift(editAndShare);
            editIcon.attr('disabled', 'true');
            editIcon.addClass('disabled');
            editIcon.css('pointer-events', 'none');
            editIcon.css('opacity', '0.5');
        }
        else if (this.isDashboardRendering && editEnabled && !(((_w = itemDetails === null || itemDetails === void 0 ? void 0 : itemDetails.ItemDetail) === null || _w === void 0 ? void 0 : _w.CanWrite) || (itemDetails === null || itemDetails === void 0 ? void 0 : itemDetails.CanWrite))) {
            console.warn('Edit is set to true, but you’re not authorized to make changes to this dashboard.');
        }
        if (refreshGroup.items.length > 0) {
            arg.iconsinformation.unshift(refreshGroup);
            arg.iconsinformation[0].enableGroupSeperator = (fullScreenEnabled || this.isEditGroupSeparatorEnabled) ? false : true;
        }
        if (filterOverviewOption.items.length > 0) {
            arg.iconsinformation.unshift(filterOverviewOption);
        }
        if (isDynamicTranslatorAdded) {
            arg.iconsinformation.unshift(translatorGroup);
        }
        if (themeGroup.items.length > 0) {
            arg.iconsinformation.unshift(themeGroup);
        }
        if (isSummarizationAdded) {
            arg.iconsinformation.unshift(summarizeGroup);
        }
        if (serverFnc instanceof Function) {
            serverFnc.call(this, arg);
        }
        const clientFnc = window[(_y = (_x = this.embedOptions.events) === null || _x === void 0 ? void 0 : _x.viewer) === null || _y === void 0 ? void 0 : _y.beforeToolBarItemsRender];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_0 = (_z = this.embedOptions.events) === null || _z === void 0 ? void 0 : _z.viewer) === null || _0 === void 0 ? void 0 : _0.beforeToolBarItemsRender) instanceof Function) {
            (_2 = (_1 = this.embedOptions.events) === null || _1 === void 0 ? void 0 : _1.viewer) === null || _2 === void 0 ? void 0 : _2.beforeToolBarItemsRender.call(this, arg);
        }
        if (![...document.head.querySelectorAll('style')].some(style => style.innerHTML.includes('#dashboard-refresh { display: none !important'))) {
            bbEmbed('<style type="text/css"> #dashboard-refresh { display: none !important} </style>').appendTo('head');
        }
        const cultureScript = "cultures/boldbi.cultures.min.js";
        const scripts = document.querySelectorAll("script");
        const cultureMatchingScripts = Array.from(scripts).filter(script => script.src.includes(cultureScript));
        if (cultureMatchingScripts.length > 1) {
            cultureMatchingScripts.slice(1).forEach(script => {
                var _a;
                (_a = script.parentElement) === null || _a === void 0 ? void 0 : _a.removeChild(script);
            });
        }
    }
    _createBannerIcon(tag, id, className, label, dataName, dataEvent, showText, css, href) {
        if (showText) {
            return bbEmbed(tag, {
                id: id,
                html: bbEmbed('<span/>', { 'class': 'icon-with-label', text: label, css: { 'font-family': 'Roboto', 'padding': '10px' } }),
                'class': 'server-banner-icon e-dashboard-banner-icon bbi-dbrd-designer-hoverable ' + className,
                'data-name': dataName,
                'data-event': dataEvent,
                'href': href,
                css: css
            });
        }
        else {
            return bbEmbed(tag, {
                id: id,
                'class': 'server-banner-icon e-dashboard-banner-icon bbi-dbrd-designer-hoverable ' + className,
                'data-tooltip': label,
                'data-name': dataName,
                'data-event': dataEvent,
                css: css
            });
        }
    }
    _onBoldBIDashboardBeforeOtherOptionContextMenuRender(arg) {
        var _a, _b, _c, _d, _e, _f;
        if (this.dashboardWidgetExports.dashboard.showExport == false) {
            arg.iconsinformation = this._arraySlice(arg.iconsinformation, 'groupName', 'export');
        }
        const serverFnc = window[this.beforeOtherRenderFn];
        if (serverFnc instanceof Function) {
            serverFnc.call(this, arg);
        }
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.beforeContextMenuRender];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.viewer) === null || _d === void 0 ? void 0 : _d.beforeContextMenuRender) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.viewer) === null || _f === void 0 ? void 0 : _f.beforeContextMenuRender.call(this, arg);
        }
    }
    _onBoldBIDashboardSaveFilter(arg) {
        var _a, _b;
        const that = this;
        const SaveEvent = ((_b = (_a = that.embedOptions.events) === null || _a === void 0 ? void 0 : _a.filters) === null || _b === void 0 ? void 0 : _b.beforeSaveViewDialogOpen) || that.embedOptions.dashboardSettings.saveFilterClick;
        const serverFnc = window[that.beforeSaveViewDialogOpenFn];
        if (serverFnc instanceof Function) {
            serverFnc.call(that, arg);
        }
        const clientFnc = window[`${SaveEvent}`];
        if (clientFnc instanceof Function) {
            clientFnc.call(that, arg);
        }
        if (SaveEvent instanceof Function) {
            SaveEvent.call(that, arg);
        }
        if (arg.cancel === false) {
            if (that.embedOptions.dashboardId == '' && that.embedOptions.dashboardIds == '') {
                console.error(embeddingLocalization_1.errorMessages['EmptyDbrdCreate']);
            }
            else {
                // If arg.viewId is defined, it will update the existing View; if undefined or null, it will create a new View.
                bbEmbed('body').find('#save_view_dialog_wrapper').remove();
                let dashboardId;
                if (that.embedOptions.dashboardIds && that.embedOptions.dashboardIds.length > 0) {
                    dashboardId = that.embedOptions.dashboardId = that.getActiveChildDashboardId();
                }
                else {
                    dashboardId = that.isMultiTab ? that.getActiveChildDashboardId() : that.embedOptions.dashboardId;
                }
                if (arg.viewId) {
                    const viewParameters = {
                        ViewId: arg.viewId,
                        DashboardId: dashboardId,
                        QueryString: arg.data.encryptedData
                    };
                    that.updateFilterView(viewParameters, function (view, message) {
                        console.log(message + embeddingLocalization_1.successMessages['UpdateFilterViewMsg'] + view.ViewId);
                    });
                }
                else {
                    that._createSaveViewDialog(arg);
                }
            }
        }
    }
    _addSaveViewDialogStyles() {
        bbEmbed('<style type="text/css"> \
                    #save_view_dialog_header .su-view { float: left; padding-top: 5px; padding-right: 5px; font-size: 14px; color: var(--primary-text-normal-color); } \
                    #save_view_dialog_content { font-size: 12px; line-height: 1.4; } \
                    #save_view_dialog_header #save_view_dialog_header_title { color: var(--primary-text-normal-color);font-family: var(--font-family); font-size: 14px; padding-top: 5px; line-height: 15px; } \
                    #view_name_left_col { width: 25%; font-family: var(--font-family); font-size: 13px; float: left; text-align: right; margin: 5px 0px; } \
                    #view_name_right_col { width: 61%; float: left; margin-left: 50px; } \
                    #view_name_division {height: 50px} \
                    #default_view_division {height: 50px} \
                    #default_view_left {width: 25%; font-size: 13px; font-family: var(--font-family); float: left; text-align: right; margin: 5px 0px;} \
                    #default_view_right { width: 61%; float: left; margin-left: 50px; margin-top:5px; margin-bottom:5px} \
                    #view_name_textbox { width: 100%; border: 1px solid var(--secondary-border-color); padding: 6px 12px; color: var(--primary-text-normal-color); background: var(--primary-background-color); font-size: 12px; } \
                    #view_name_textbox:focus { border-color: var(--primary-branding-border-color)!important; } \
                    #cancel_button:hover { background: var(--secondary-btn-bg-hover-color); border: 1px solid var(--secondary-btn-border-normal-color); color: var(--secondary-btn-text-hover-color); } \
                    #save_button:hover { background: var(--primary-btn-bg-hover-color); border: 1px solid var(--primary-btn-border-normal-color); color: var(--primary-btn-text-hover-color) !important; } \
                    #save_view_dialog_footer { padding: 10px 15px; border-top: 1px solid var(--secondary-border-color); background: var(--secondary-background-color); } \
                    #save_view_dialog .e-dlg-closeicon-btn { margin-right: 5px; padding: 5px 0px; width: 15px; height: 20px; } \
                    #save_view_dialog .e-dlg-closeicon-btn .e-icon-dlg-close { font-size: 10px; color: var(--hyper-link-hover-color); } \
                    #save_view_dialog .e-dlg-closeicon-btn:hover, #save_view_dialog .e-dlg-closeicon-btn { background: var(--primary-background-color); } \
                    #save_view_dialog .e-dlg-content { background: var(--primary-background-color); color: var(--primary-text-normal-color); padding-bottom: 25px; } \
                    #view_name_err_msg { display: none; color: #ff3b30; font-size: 12px; } \
                    #cancel_button { background: var(--secondary-btn-bg-normal-color); border: 1px solid var(--secondary-btn-border-normal-color); color: var(--secondary-text-normal-color); font-family: var(--font-family); } \
                    #save_button { margin-right: 15px; background: var(--primary-btn-bg-normal-color); border: 1px solid var(--primary-btn-border-normal-color); color: var(--primary-btn-text-normal-color); font-family: var(--font-family); } \
                    #save_view_dialog .e-dlg-header-content { padding: 10px 15px; height: 40px; background: var(--primary-background-color); color: var(--primary-text-normal-color); } \
                    #save_view_dialog { background: var(--primary-background-color); } \
                    .footer-button-class { border-radius: 4px; display: inline-block; cursor: pointer; font-size: 12px; float: right; font-weight: 600; height: 32px; line-height: 18px; min-width: 90px; outline: 0; text-align: center; padding: 6px 20px; } \
                    .e-dlg-overlay { position: fixed; } \
                    .viewname-textbox-error { border: 1px solid #ff3b30 !important; } \
                    .default_view_switch {position: relative;display: inline-block;width: 28px; /* Width of the switch */height: 16px; /* Height of the switch margin-top: */}\
                    .default_view_switch input {  display: none;}\
                    .default_view_slider {position: absolute;cursor: pointer;top: 0;left: 0;right: 0;bottom: 0;background-color: var(--material-switch-background-bg-normal-color); border: 1px solid var(--secondary-btn-border-normal-color); -webkit-transition: .4s;transition: .4s;border-radius: 16px; /* Half of the height for a round shape */}\
                    .default_view_slider:before { position: absolute; content: ""; height: 9px; /* Height minus border width */width: 9px; /* Height minus border width */top: 3px; /* (Width - Height) / 2 to center it horizontally */ bottom: 3px; /* (Height - Height) / 2 to center it vertically  */left:2px; background-color: var(--material-switch-foreground-bg-normal-color); -webkit-transition: .4s; transition: .4s; border-radius: 50%; }\
                    .default_view_slider:hover {border: 1px solid var(--hover-icon-color);}\
                    input:checked + .default_view_slider { background-color: var(--primary-branding-color); border-color:var(--primary-branding-border-color);}\
                    input:focus + .default_view_slider {  box-shadow: 0 0 0.5px #2196F3;}\
                    input:checked + .default_view_slider:before {-webkit-transform: translateX(17.5px); /* Half of the width minus half of the height */-ms-transform: translateX(17.5px);transform: translateX(13.5px);background-color: white;}\
                    #info-icon {padding-left: 15px; cursor: pointer; font-size: 12px;} \
                    .su-info:before {content: \u24D8;}\
                    .default_view_slider_disable:before { position: absolute; content: ""; height: 9px; /* Height minus border width */width: 9px; /* Height minus border width */top: 3px; /* (Width - Height) / 2 to center it horizontally */ bottom: 3px; /* (Height - Height) / 2 to center it vertically */left:2px;background: var(--material-switch-foreground-bg-disable-color); -webkit-transition: .4s; transition: .4s; border-radius: 50%; }\
                    .tooltip {position: relative;display: inline-block;}\
                    .tooltip .tooltiptext {visibility: hidden;font-size: 11.8px;width: 320px;background: var(--primary-background-color);font-family: var(--font-family);color: var(--primary-text-normal-color);text-align: left;border-radius: 6px;padding: 5px;position: absolute;z-index: 1;top:130%;left:270%;margin-left:-60px; opacity: 0;transition: opacity 0.3s; border: 1px solid var(--secondary-border-color); box-shadow: 0 6px 12px rgba(0,0,0,.175)}\
                    .tooltip:hover .tooltiptext {visibility: visible;opacity: 1;}\
                    </style > ').appendTo('head');
    }
    _createSaveViewDialog(args) {
        const that = this;
        that._addSaveViewDialogStyles();
        const saveViewDialogWrapper = bbEmbed('<div>')
            .attr({
            'id': 'save_view_dialog_wrapper',
            'class': 'bi-dashboard'
        })
            .appendTo('body');
        const saveViewDialog = bbEmbed('<div>')
            .attr('id', 'save_view_dialog')
            .appendTo(saveViewDialogWrapper);
        const saveViewHeader = '<div id="save_view_dialog_header">' +
            '<span class="su su-view"></span>' +
            '<div id="save_view_dialog_header_title">Save View</div>' +
            '</div>';
        const saveViewContent = `
            <div id='save_view_dialog_content'>
                <div id = "view_name_division">
                    <label id='view_name_left_col'>Name*</label>
                    <div id='view_name_right_col'>
                        <input type='text' id='view_name_textbox' data-query='${args.data.encryptedData}' data-id='${args.viewId}'>
                        <span id='view_name_err_msg'></span>
                    </div>
                </div>
                <div id="default_view_division">
                <label class="text-label" id="default_view_left">Mark as Default</label>
                    <div id='default_view_right'>
                        <label class="default_view_switch">
                            <input type="checkbox" id="default_view_checkbox">
                            <span class="default_view_slider" id="default_slider"></span>
                        </label>
                        <div class="tooltip">
                            <div class="su su-info bbi-dbrd-designer-hoverable" id="info-icon" data-tooltip></div>
                            <div class="tooltiptext" id="tooltip-text"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const saveViewFooter = bbEmbed('<div>')
            .attr('id', 'save_view_dialog_footer');
        const saveButton = bbEmbed('<button>')
            .attr('id', 'save_button')
            .addClass('footer-button-class')
            .text('Save').on('click', () => that._saveFilterView(that));
        const cancelButton = bbEmbed('<button>')
            .attr('id', 'cancel_button')
            .addClass('footer-button-class')
            .text('Cancel')
            .on('click', function () {
            bbEmbed('body').find('#save_view_dialog_wrapper, #success_save_view_dialog_wrapper').remove();
        });
        saveViewFooter.append(cancelButton);
        saveViewFooter.append(saveButton);
        saveViewDialog.append(saveViewFooter);
        const saveViewDialogObj = new window.ejdashboard.popups.Dialog({
            header: saveViewHeader,
            width: '600px',
            isModal: true,
            showCloseIcon: true,
            target: saveViewDialogWrapper[0],
            content: saveViewContent
        });
        saveViewDialogObj.appendTo('#save_view_dialog');
        document.getElementById('view_name_textbox').addEventListener('input', function () {
            that._viewNameValidation();
        });
        const tooltipIcon = document.getElementById('info-icon');
        const tooltipText = document.getElementById('tooltip-text');
        let infoMessage;
        tooltipIcon.addEventListener('mouseover', function () {
            tooltipText.textContent = infoMessage;
        });
        tooltipIcon.addEventListener('mouseout', function () {
            tooltipText.textContent = ''; // Clear the tooltip when mouse leaves
        });
        if (!this.isDefaultView) {
            bbEmbed('.default_view_slider').css({ 'background': 'var(--material-switch-background-bg-disable-color)', 'border': '1px solid var(--material-switch-background-border-disable-color)' });
            const defaultViewSlider = document.getElementById('default_slider');
            defaultViewSlider.classList.add('default_view_slider_disable');
            document.getElementById('default_view_checkbox').checked = false;
            document.getElementById('default_view_checkbox').disabled = true;
            infoMessage = embeddingLocalization_1.successMessages['DefaultViewInfoMsg'];
        }
        else {
            document.getElementById('default_view_checkbox').checked = true;
            infoMessage = embeddingLocalization_1.successMessages['NonDefaultViewInfoMsg'];
        }
    }
    _saveFilterView(dbrdInstance) {
        const that = dbrdInstance;
        const inputElement = bbEmbed('#view_name_textbox')[0];
        if (that._viewNameValidation()) {
            let activeChildDashboardId;
            if (!(this.embedOptions.dashboardIds.length > 0)) {
                activeChildDashboardId = that.isMultiTab ? that.getActiveChildDashboardId() : '';
            }
            const viewName = inputElement.value;
            const queryString = inputElement.getAttribute('data-query');
            const viewId = inputElement.getAttribute('data-id');
            const viewParameters = {
                ViewName: viewName,
                ItemId: that.embedOptions.dashboardId,
                QueryString: queryString,
                ChildItemId: activeChildDashboardId,
                IsDefault: document.getElementById('default_view_checkbox').checked ? true : false
            };
            const saveFilterViewCallback = (responseViewInfo) => {
                if (responseViewInfo) {
                    bbEmbed('body').find('#save_view_dialog_wrapper').remove();
                }
                else {
                    that._viewNameValidation(true);
                }
            };
            if (viewId === 'null') {
                that.saveFilterView(viewParameters, saveFilterViewCallback);
            }
            else {
                that.saveAsFilterView(viewParameters, saveFilterViewCallback);
            }
        }
    }
    _updateInFilterOverviewUI(viewName, viewId) {
        let dashboardInstance = {};
        if (this.isMultiTab) {
            dashboardInstance = window.bbEmbed('.e-content .e-active').find('.bbembed-multitab-dbrd').data('BoldBIDashboardDesigner');
        }
        else {
            dashboardInstance = this._getDashboardInstance();
        }
        if (dashboardInstance) {
            dashboardInstance._updateFilterOverview(viewName, viewId);
        }
    }
    _viewNameValidation(isExistingView) {
        const textBox = bbEmbed('#view_name_textbox');
        const errorMessage = bbEmbed('#view_name_err_msg');
        const specialCharsRegex = /^[a-zA-Z0-9!@$^ ()_=\-}{.`~]*$/;
        const containsSpecialChars = !(specialCharsRegex.test(textBox.val()));
        const isEmptyString = this._isEmptyOrSpaces(textBox[0].value);
        if (isExistingView || containsSpecialChars || isEmptyString) {
            errorMessage.css({ 'display': 'block', 'font-family': 'var(--font-family)' })
                .text(isExistingView ? embeddingLocalization_1.errorMessages['ExistedViewName'] :
                containsSpecialChars ? embeddingLocalization_1.errorMessages['AvoidSplChar'] :
                    isEmptyString ? embeddingLocalization_1.errorMessages['EmptyViewName'] : '');
            textBox.addClass('viewname-textbox-error');
            return false;
        }
        else {
            errorMessage.css('display', 'none').text();
            textBox.removeClass('viewname-textbox-error');
            return true;
        }
    }
    getActiveChildDashboardId() {
        const regex = /^([\da-f]{8})([\da-f]{4})([\da-f]{4})([\da-f]{4})([\da-f]{12})$/;
        const activeChildDashboardId = window.bbEmbed('.e-content .e-active').find('.bbembed-multitab-dbrd').data('BoldBIDashboardDesigner')._id.split('_')[1].replace(regex, '$1-$2-$3-$4-$5');
        return activeChildDashboardId;
    }
    _getParametersFromQueryString(queryString) {
        const filterQuery = JSON.parse(decodeURIComponent(queryString).split('filterQuery=')[1]);
        return filterQuery.map((query) => {
            const columnName = query.dimfi && !query.dimfi.c.toLowerCase().includes('include') ? `${query.cn} (${query.dimfi.c})` : query.cn;
            const columnValues = query.dimfi ? query.dimfi.t : query.idf.dfl;
            return {
                name: columnName,
                values: columnValues
            };
        });
    }
    _onBoldBIDashboardSaveAsFilter(arg) {
        var _a, _b;
        const that = this;
        const saveAsEvent = ((_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.filters) === null || _b === void 0 ? void 0 : _b.beforeSaveAsViewDialogOpen) || this.embedOptions.dashboardSettings.saveAsFilterClick;
        const serverFnc = window[this.beforeSaveAsViewDialogOpenFn];
        if (serverFnc instanceof Function) {
            serverFnc.call(this, arg);
        }
        const clientFnc = window[`${saveAsEvent}`];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (saveAsEvent instanceof Function) {
            saveAsEvent.call(this, arg);
        }
        if (arg.cancel === false) {
            if (that.embedOptions.dashboardId == '') {
                console.error(embeddingLocalization_1.errorMessages['EmptyDbrdCreate']);
            }
            else {
                bbEmbed('body').find('#save_view_dialog_wrapper').remove();
                that._createSaveViewDialog(arg);
            }
        }
    }
    _onBoldBIDashboardOpenViewSection(arg) {
        var _a, _b;
        const that = this;
        const viewSavedEvent = ((_b = (_a = that.embedOptions.events) === null || _a === void 0 ? void 0 : _a.filters) === null || _b === void 0 ? void 0 : _b.onSavedFilterClick) || that.embedOptions.dashboardSettings.viewSavedFiltersClick;
        const serverFnc = window[that.onViewSavedFiltersClickFn];
        const itemId = this.isMultiTab ? this.getActiveChildDashboardId() : this.embedOptions.dashboardId;
        this.deprecated = false;
        this.getViewsByDashboardId(itemId, function (viewInfos) {
            arg.viewInfos = viewInfos;
        });
        if (serverFnc instanceof Function) {
            serverFnc.call(that, arg);
        }
        const clientFnc = window[`${viewSavedEvent}`];
        if (clientFnc instanceof Function) {
            clientFnc.call(that, arg);
        }
        if (viewSavedEvent instanceof Function) {
            viewSavedEvent.call(that, arg);
        }
    }
    _onGetLinkedDashboardDetails(args) {
        const that = this;
        var viewerModel;
        var argument = typeof args != "undefined" && args != null ? args : "";
        var requestType = !this._isNullOrUndefined(argument) && typeof argument.itemType != "undefined" && argument.itemType != null ? argument.itemType : null;
        if (!this._isNullOrUndefined(requestType)) {
            if (requestType.toLowerCase() == "set") {
                var dashboardRenderData = {
                    itemIdList: args.itemCollection
                };
                const token = this._validatetoken(that.accessToken);
                bbEmbed.ajax({
                    type: "POST",
                    url: this.dashboardServerApiUrl + "/embed/linked-dashboard-details",
                    headers: {
                        'Authorization': token
                    },
                    contentType: "application/json",
                    data: JSON.stringify(dashboardRenderData),
                    success: function (data) {
                        that.embedOptions.dashboardDetailList = data.Data;
                    }
                });
            }
            else if (requestType.toLowerCase() == "get") {
                if (!this._isNullOrUndefined(that.embedOptions.dashboardDetailList)) {
                    var filteredDetail = that.embedOptions.dashboardDetailList.filter(item => item.Id === args.itemId);
                    var updatedCategoryName = filteredDetail[0].CategoryName;
                    bbEmbed("#favorite_Item").attr("data-item-id", filteredDetail[0].Id);
                    bbEmbed("#dashboard_Comment").attr({
                        "data-item-id": filteredDetail[0].Id,
                        "data-category-name": updatedCategoryName,
                        "data-item-name": filteredDetail[0].Name
                    });
                    bbEmbed("#isMultiDashboard").attr("data-item-id", args.itemId);
                    viewerModel = {
                        itemId: args.itemId,
                        dashboardPath: args.itemId + "/" + filteredDetail[0].Version,
                        dashboardName: filteredDetail[0].Name,
                    };
                    args.modelInfo = viewerModel;
                }
            }
        }
    }
    _onBoldBIDashboardBannerIconClick(arg) {
        var _a, _b, _c, _d, _e, _f;
        if (arg.name.toLowerCase() == 'fullscreen') {
            this._switchFullscreenMode(arg);
        }
        if (arg.name.toLowerCase() == 'refreshdashboard') {
            if (this.isMultiTab) {
                const dashboardInstance = window.bbEmbed('.e-content .e-active').find('.bbembed-multitab-dbrd').data('BoldBIDashboardDesigner');
                dashboardInstance.updateDashboard();
            }
            else {
                const dashboardInstance = this._getDashboardInstance();
                dashboardInstance.updateDashboard();
            }
        }
        if (arg.name.toLowerCase() == 'editdashboard') {
            this._initializeDashboardContainer();
            this.embedOptions.mode = BoldBI.Mode.Design;
            this._showLoader(this.embedOptions.embedContainerId);
            // The viewer may have loaded only viewer (or selective) assets; add the designer assets and
            // render only once the designer constructor exists.
            this.optimizedAssetsActive = false;
            // The flag is only ever set elsewhere; clear a stale failure so a retry is not rejected on the first poll.
            this.failedDependencyScript = false;
            this._loadDepedentFiles();
            // _addedDependentFiles skips files that already exist, so repeating _loadDepedentFiles does not inject duplicates.
            if (this.editDesignerWait) {
                clearInterval(this.editDesignerWait);
            }
            const waitStart = Date.now();
            this.editDesignerWait = setInterval(() => {
                if (this._areViewerDependenciesReady()) {
                    clearInterval(this.editDesignerWait);
                    this.editDesignerWait = null;
                    this._renderDashboard(this._authorizeResponse);
                }
                else if (this.failedDependencyScript || Date.now() - waitStart > 30000) {
                    clearInterval(this.editDesignerWait);
                    this.editDesignerWait = null;
                    this._throwError('Dashboard resources could not be loaded. Reload the page to try again.', this.embedOptions.embedContainerId);
                }
            }, 100);
        }
        if (arg.name.toLowerCase() == 'dashboardparameters') {
            const styleElement = document.createElement('style');
            styleElement.innerHTML = '.remove-scroller-dashboard-parameter { width: 100% !important; height: 100% !important; color: #333; background: #fff; border-radius: 0; }';
            document.head.appendChild(styleElement);
            const that = this;
            setTimeout(function () {
                const dashboardInstance = that.isMultiTab ? window.bbEmbed('.e-content .e-active').find('.bbembed-multitab-dbrd').data('BoldBIDashboardDesigner') : that._getDashboardInstance();
                bbEmbed('#' + dashboardInstance._id + '_dashboardparameter_dialog').addClass('remove-scroller-dashboard-parameter');
            }, 50);
        }
        const serverFnc = window[this.onBannerIconClickFn];
        if (serverFnc instanceof Function) {
            serverFnc.call(this, arg);
        }
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.onToolbarItemClick];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.viewer) === null || _d === void 0 ? void 0 : _d.onToolbarItemClick) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.viewer) === null || _f === void 0 ? void 0 : _f.onToolbarItemClick.call(this, arg);
        }
        if (typeof (arg.name) != 'undefined' && arg.name.toLowerCase() == 'theming') {
            let embedId;
            if (this.isMultiTab) {
                this.multiTabTheme = arg.selectedTheme;
                const dashboardInstance = window.bbEmbed('.e-content .e-active').find('.bbembed-multitab-dbrd').data('BoldBIDashboardDesigner');
                dashboardInstance.applyDashboardTheme(arg.selectedTheme);
                this.setDefaultTheme(dashboardInstance.modules.themeHelper.getBannerBackground(), dashboardInstance.modules.themeHelper.getBannerTextColor(), dashboardInstance.modules.themeHelper.getBannerIconColor());
                const dashboardContainer = window.bbEmbed('#' + this.embedOptions.embedContainerId).find('.e-content .bbembed-multitab-dbrd');
                for (let i = 0; i < dashboardContainer.length; i++) {
                    if (window.bbEmbed(window.bbEmbed('.e-content .e-active').find('.bbembed-multitab-dbrd')).attr('id') != window.bbEmbed(dashboardContainer[`${i}`]).attr('id')) {
                        const embedId = window.bbEmbed(dashboardContainer[`${i}`]).attr('id');
                        const dashboardViewerInstance = this._getDashboardInstance(embedId);
                        if (dashboardViewerInstance != undefined) {
                            dashboardViewerInstance.applyDashboardTheme(arg.selectedTheme);
                        }
                    }
                }
            }
            else {
                const dashboardViewerInstance = this._getDashboardInstance(embedId);
                dashboardViewerInstance.applyDashboardTheme(arg.selectedTheme);
            }
        }
    }
    getComments(commentType, args, callBackFn) {
        this.deprecationMessage('getComments');
        const that = this;
        const data = {
            'ItemId': commentType == 'dashboard' ? args.dashboardId : args.widgetId,
            'DashboardItemId': commentType == 'dashboard' ? ((this.isMultiTab ? args.multitabDashboardId : args.dashboardId)) : (args.dashboardId),
            'ItemType': commentType,
            'ParentItemId': this.isMultiTab ? args.multitabDashboardId : null,
            'CommentAction': 3, //To get dashboard comment or widget comment from server.
            'OrderBy': 1 //To get the comment in decending order (newly added first).
        };
        var token = this._validatetoken(this.accessToken);
        bbEmbed.ajax({
            async: false,
            type: 'POST',
            url: this.dashboardServerApiUrl + '/comments/operation',
            headers: {
                'Authorization': token
            },
            data: JSON.stringify(data),
            contentType: 'application/json',
            success: function (result) {
                if (result.Status) {
                    if (commentType == 'dashboard') {
                        that.commentsArgs['Comments'] = result.Comments;
                        that.commentsArgs['ActiveCommentsCount'] = result.ActiveCommentsCount;
                        that.commentsArgs['SortBy'] = 1;
                        that.commentsArgs['DashboardId'] = result.ItemId;
                        if (window[`${callBackFn}`] instanceof Function) {
                            window[`${callBackFn}`].call(that, that.commentsArgs);
                        }
                        else {
                            callBackFn.call(that, that.commentsArgs);
                        }
                    }
                    else if (commentType == 'widget') {
                        const widgetContainer = bbEmbed('[data-widget-id=' + args.widgetId + ']');
                        const widgetId = widgetContainer[0].id;
                        const widgetContainerWidth = bbEmbed('#' + widgetId).width();
                        const positionX = widgetContainer.offset().left + widgetContainerWidth;
                        const positionY = widgetContainer.offset().top;
                        let right = bbEmbed(window).width() - (positionX + 350);
                        if (right < 0) {
                            right = bbEmbed(window).width() - (positionX - (bbEmbed(window).width() < 450 ? 0 : 75));
                            if (bbEmbed(window).width() < 375) {
                                right = 0;
                            }
                        }
                        that.commentsArgs['Comments'] = result.Comments;
                        that.commentsArgs['Position'] = { 'top': positionY + 20, 'right': right + 40 };
                        that.commentsArgs['ActiveCommentsCount'] = result.ActiveCommentsCount;
                        that.commentsArgs['SortBy'] = 1;
                        that.commentsArgs['WidgetId'] = args.widgetId;
                        that.commentsArgs['DashboardId'] = args.dashboardId;
                        if (window[`${callBackFn}`] instanceof Function) {
                            window[`${callBackFn}`].call(that, that.commentsArgs);
                        }
                        else {
                            callBackFn.call(that, that.commentsArgs);
                        }
                    }
                }
            },
            error: function (jqXHR) { that.ajaxErrorFnc(jqXHR); }
        });
    }
    /**
     * @param {object} arg - It is an object that holds 'content' - Defines the comment you want to add, 'dashboardId" -Defines the unique id of the dashboard,"parentCommentId" Defines the comment Id of the comment for which the reply comment is to be added. It should be defined only when adding a reply to the dashboard comment. For other cases, it should be null,"multitabDashboardId"Defines the unique id of the multitab dashboard. It should be defined only when adding a multitab dashboard comment. For other cases, it should be null.
     * @param {string} arg.content - Defines the comment you want to add to the dashboard.
     * @param {string} arg.dashboardId - Define the unique id of the dashboard.
     * @param {string} arg.multitabDashboardId - Defines the unique id of the multitab dashboard
     * @param {string} arg.parentCommentId - Defines the comment Id of the comment for which the reply comment is to be added. It should be defined only when adding a reply to the Dashboard comment. For other cases, it should be null.
     * @param {string} callBackFn - It denotes the callback method name that must be defined. It would returns the updated comments as arguments.
     */
    addDashboardComment(arg, callBackFn) {
        this.deprecationMessage('addDashboardComment');
        const that = this;
        const regex = /^(?:\{{0,1}(?:[0-9a-fA-F]){8}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){12}\}{0,1})$/;
        const isGuidDbrd = regex.exec(arg.dashboardId);
        const isGuidMultiDbrd = arg.multitabDashboardId ? (regex.exec(arg.multitabDashboardId) ? true : false) : true;
        const isReplyCmtId = arg.parentCommentId ? (Number(arg.parentCommentId) ? true : false) : true;
        if (isGuidDbrd && isGuidMultiDbrd && isReplyCmtId && !this._isEmptyOrSpaces(arg.content)) {
            const isoStr = new Date().toISOString();
            const data = {
                'ItemType': 'dashboard',
                'Comment': arg.content,
                'ItemId': arg.dashboardId,
                'ParentId': arg.parentCommentId,
                'ParentItemId': arg.multitabDashboardId,
                'CommentAction': 0, //To add comment in server
                'CurrentDate': isoStr, // Current time
                'Url': this.dashboardUrl
            };
            var token = this._validatetoken(this.accessToken);
            bbEmbed.ajax({
                async: false,
                type: 'POST',
                url: this.dashboardServerApiUrl + '/comments/operation',
                headers: {
                    'Authorization': token
                },
                data: JSON.stringify(data),
                contentType: 'application/json',
                success: function (result) {
                    if (result.Status) {
                        that.deprecated = false;
                        that.getComments('dashboard', arg, callBackFn);
                    }
                },
                error: function (jqXHR) { that.ajaxErrorFnc(jqXHR); }
            });
        }
        else {
            if (!isGuidDbrd || !isGuidMultiDbrd) {
                console.error(embeddingLocalization_1.errorMessages['InvalidDashboardID']);
            }
            else if (!isReplyCmtId) {
                console.error(embeddingLocalization_1.errorMessages['InvalidReplyCommentID']);
            }
            else if (this._isEmptyOrSpaces(arg.content)) {
                console.error(embeddingLocalization_1.errorMessages['InvalidCommentText']);
            }
        }
    }
    /**
     * @param {object} arg - It is an object that holds 'content' - Defines the comment you want to add,'widgetId' - Defines the unique id of the widget,"dashboardId" -Defines the unique id of the dashboard,"parentCommentId" - Defines the comment Id of the comment for which the reply comment is to be added. It should be defined only when adding a reply to the widget comment. For other cases, it should be null,"multitabDashboardId"- Defines the unique id of the multitab dashboard. It should be defined only when adding a multitab widget comment. For other cases, it should be null.
     * @param {string} arg.content - Defines the comment you want to add to the Widget.
     * @param {string} arg.widgetId - Defines the unique id of the widget
     * @param {string} arg.dashboardId - Defines the unique id of the dashboard
     * @param {string} arg.parentCommentId - Defines the comment Id of the comment for which the reply comment is to be added. It should be defined only when adding a reply to the widget comment. For other cases, it should be null.
     * @param {string} arg.multitabDashboardId - Defines the unique id of the multitab dashboard. It should be defined only when adding a multitab widget comment. For other cases, it should be null.
     * @param {string} callBackFn -  It denotes the callback method name that must be defined. It would returns the updated comments as arguments.
     */
    addWidgetComment(arg, callBackFn) {
        this.deprecationMessage('addWidgetComment');
        const that = this;
        const regex = /^(?:\{{0,1}(?:[0-9a-fA-F]){8}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){12}\}{0,1})$/;
        const isGuidDbrd = regex.exec(arg.dashboardId);
        const isGuidWidget = regex.exec(arg.widgetId);
        const isGuidMultiDbrd = arg.multitabDashboardId ? (regex.exec(arg.multitabDashboardId) ? true : false) : true;
        const isReplyCmtId = arg.parentCommentId ? (Number(arg.parentCommentId) ? true : false) : true;
        if (isGuidWidget && isGuidDbrd && isGuidMultiDbrd && isReplyCmtId && !this._isEmptyOrSpaces(arg.content)) {
            const isoStr = new Date().toISOString();
            const data = {
                'ItemType': 'widget',
                'Comment': arg.content,
                'ItemId': arg.widgetId,
                'DashboardItemId': arg.dashboardId,
                'ParentId': arg.parentCommentId,
                'ParentItemId': arg.multitabDashboardId,
                'CommentAction': 0, // To add comment in server
                'CurrentDate': isoStr, // Current time
                'Url': this.dashboardUrl
            };
            var token = this._validatetoken(this.accessToken);
            bbEmbed.ajax({
                async: false,
                type: 'POST',
                url: this.dashboardServerApiUrl + '/comments/operation',
                headers: {
                    'Authorization': token
                },
                data: JSON.stringify(data),
                contentType: 'application/json',
                success: function (result) {
                    if (result.Status) {
                        that.deprecated = false;
                        that.getComments('widget', arg, callBackFn);
                    }
                },
                error: function (jqXHR) { that.ajaxErrorFnc(jqXHR); }
            });
        }
        else {
            if (!isGuidDbrd || !isGuidMultiDbrd || !isGuidWidget) {
                console.error(embeddingLocalization_1.errorMessages['InvalidDbrdAndWidgetID']);
            }
            else if (!isReplyCmtId) {
                console.error(embeddingLocalization_1.errorMessages['InvalidReplyCommentID']);
            }
            else if (this._isEmptyOrSpaces(arg.content)) {
                console.error(embeddingLocalization_1.errorMessages['InvalidCommentText']);
            }
        }
    }
    /**
     * @param {object} arg - It is an object that holds "commentId" - Defines the comment Id of the comment you want to delete,"dashboardId" - Defines the unique dashboard Id,"multitabDashboardId" - Defines the unique id of the multitab dashboard. It should be defined only when deleting a multitab dashboard comment. For other cases, it should be null.
     * @param {string} arg.commentId - Defines the comment Id of the comment you want to delete in the dashboard.
     * @param {string} arg.dashboardId - Defines the unique dashboard Id
     * @param {string} arg.multitabDashboardId - Defines the unique id of the multitab dashboard
     * @param {string} callBackFn - It denotes the callback method name that must be defined. It would returns the updated comments as arguments.
     */
    deleteDashboardComment(arg, callBackFn) {
        this.deprecationMessage('deleteDashboardComment');
        const that = this;
        const regex = /^(?:\{{0,1}(?:[0-9a-fA-F]){8}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){12}\}{0,1})$/;
        const isGuidDbrd = regex.exec(arg.dashboardId);
        const isGuidMultiDbrd = arg.multitabDashboardId ? (regex.exec(arg.multitabDashboardId) ? true : false) : true;
        if (isGuidDbrd && isGuidMultiDbrd && !this._isEmptyOrSpaces(arg.commentId)) {
            const isoStr = new Date().toISOString();
            const data = {
                'ItemType': 'dashboard',
                'CommentId': arg.commentId,
                'ItemId': arg.dashboardId,
                'ParentItemId': arg.multitabDashboardId,
                'CommentAction': 2, // To delete comment in server
                'CurrentDate': isoStr, // Current time
                'Url': this.dashboardUrl
            };
            var token = this._validatetoken(this.accessToken);
            bbEmbed.ajax({
                async: false,
                type: 'POST',
                url: this.dashboardServerApiUrl + '/comments/operation',
                headers: {
                    'Authorization': token
                },
                data: JSON.stringify(data),
                contentType: 'application/json',
                success: function (result) {
                    if (result.Status) {
                        that.deprecated = false;
                        that.getComments('dashboard', arg, callBackFn);
                    }
                },
                error: function (jqXHR) { that.ajaxErrorFnc(jqXHR); }
            });
        }
        else {
            if (!isGuidDbrd || !isGuidMultiDbrd) {
                console.error(embeddingLocalization_1.errorMessages['InvalidDashboardID']);
            }
            else if (this._isEmptyOrSpaces(arg.commentId)) {
                console.error(embeddingLocalization_1.errorMessages['InvalidCommentID']);
            }
        }
    }
    /**
     * @param {object} arg - It is an object that holds "commentId" - It defines the comment Id of the comment that you want to delete,"widgetId" -Defines the unique widget Id,"dashboardId" -Defines the unique id of the dashboard,"multitabDashboardId" - Defines the unique id of the multitab dashboard. It should be defined only when deleting a multitab widget comment. For other cases, it should be null.
     * @param {string} arg.commentId - It defines the comment Id of the comment that you want to delete in the widget
     * @param {string} arg.widgetId - Defines the unique widget Id
     * @param {string} arg.dashboardId - Defines the unique id of the dashboard
     * @param {string} arg.multitabDashboardId - Defines the unique id of the multitab dashboard
     * @param {string} callBackFn -  It denotes the callback method name that must be defined. It would returns the updated comments as arguments.
     */
    deleteWidgetComment(arg, callBackFn) {
        this.deprecationMessage('deleteWidgetComment');
        const that = this;
        const regex = /^(?:\{{0,1}(?:[0-9a-fA-F]){8}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){12}\}{0,1})$/;
        const isGuidDbrd = regex.exec(arg.dashboardId);
        const isGuidWidget = regex.exec(arg.widgetId);
        const isGuidMultiDbrd = arg.multitabDashboardId ? (regex.exec(arg.multitabDashboardId) ? true : false) : true;
        if (isGuidWidget && isGuidDbrd && isGuidMultiDbrd && !this._isEmptyOrSpaces(arg.commentId)) {
            const isoStr = new Date().toISOString();
            const data = {
                'ItemType': 'widget',
                'CommentId': arg.commentId,
                'ItemId': arg.widgetId,
                'DashboardItemId': arg.dashboardId,
                'ParentItemId': arg.multitabDashboardId,
                'CommentAction': 2, // To delete comment in server
                'CurrentDate': isoStr, // Current time
                'Url': this.dashboardUrl
            };
            var token = this._validatetoken(this.accessToken);
            bbEmbed.ajax({
                async: false,
                type: 'POST',
                url: this.dashboardServerApiUrl + '/comments/operation',
                headers: {
                    'Authorization': token
                },
                data: JSON.stringify(data),
                contentType: 'application/json',
                success: function (result) {
                    if (result.Status) {
                        that.deprecated = false;
                        that.getComments('widget', arg, callBackFn);
                    }
                },
                error: function (jqXHR) { that.ajaxErrorFnc(jqXHR); }
            });
        }
        else {
            if (!isGuidDbrd || !isGuidMultiDbrd || !isGuidWidget) {
                console.error(embeddingLocalization_1.errorMessages['InvalidDbrdAndWidgetID']);
            }
            else if (this._isEmptyOrSpaces(arg.commentId)) {
                console.error(embeddingLocalization_1.errorMessages['InvalidCommentID']);
            }
        }
    }
    /**
     * @param {object} arg - It is an object that holds "content" - Defines the comment you have edited,"commentId" - Defines the comment Id of the comment you have edited,"dashboardId" - Defines the unique dashboard Id,"multitabDashboardId" - Defines the unique id of the multitab dashboard. It should be defined only when editing a multitab widget comment. For other cases, it should be null.
     * @param {string} arg.content - Defines the comment you have to edited in the dashboard
     * @param {string} arg.commentId - Defines the comment Id of the comment you have to edit
     * @param {string} arg.dashboardId - Defines the unique id of the dashboard
     * @param {string} arg.multitabDashboardId - Defines the unique id of the multitab dashboard
     * @param {string} callBackFn -  It denotes the callback method name that must be defined. It would returns the updated comments as arguments.
     */
    editDashboardComment(arg, callBackFn) {
        this.deprecationMessage('editDashboardComment');
        const that = this;
        const regex = /^(?:\{{0,1}(?:[0-9a-fA-F]){8}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){12}\}{0,1})$/;
        const isGuidDbrd = regex.exec(arg.dashboardId);
        const isGuidMultiDbrd = arg.multitabDashboardId ? (regex.exec(arg.multitabDashboardId) ? true : false) : true;
        if (isGuidDbrd && isGuidMultiDbrd && !this._isEmptyOrSpaces(arg.content) && !this._isEmptyOrSpaces(arg.commentId)) {
            const isoStr = new Date().toISOString();
            const data = {
                'ItemType': 'dashboard',
                'Comment': arg.content,
                'CommentId': arg.commentId,
                'ItemId': arg.dashboardId,
                'ParentItemId': arg.multitabDashboardId,
                'CommentAction': 1, // To edit comment in server
                'CurrentDate': isoStr, // Current time
                'Url': this.dashboardUrl
            };
            var token = this._validatetoken(this.accessToken);
            bbEmbed.ajax({
                async: false,
                type: 'POST',
                url: this.dashboardServerApiUrl + '/comments/operation',
                headers: {
                    'Authorization': token
                },
                data: JSON.stringify(data),
                contentType: 'application/json',
                success: function (result) {
                    if (result.Status) {
                        that.deprecated = false;
                        that.getComments('dashboard', arg, callBackFn);
                    }
                },
                error: function (jqXHR) { that.ajaxErrorFnc(jqXHR); }
            });
        }
        else {
            if (!isGuidDbrd || !isGuidMultiDbrd) {
                console.error(embeddingLocalization_1.errorMessages['InvalidDashboardID']);
            }
            else if (this._isEmptyOrSpaces(arg.commentId)) {
                console.error(embeddingLocalization_1.errorMessages['InvalidCommentID']);
            }
            else if (this._isEmptyOrSpaces(arg.content)) {
                console.error(embeddingLocalization_1.errorMessages['InvalidCommentText']);
            }
        }
    }
    /**
     * @param {object} arg - It is an object that holds,"content" - Defines the comment you have edited,"commentId" - Defines the comment Id of the comment you have edited,"widgetId" - Defines the unique widget Id,"dashboardId" - Defines the unique id of the dashboard,"multitabDashboardId" - Defines the unique id of the multitab dashboard. It should be defined only when editing a multitab dashboard comment or widget comment. For other cases, it should be null.
     * @param {string} arg.content - Defines the comment you have edited
     * @param {string} arg.commentId - Defines the comment Id of the comment you have edited
     * @param {string} arg.widgetId - Defines the unique widget Id
     * @param {string} arg.dashboardId - Defines the unique id of the dashboard
     * @param {string} arg.multitabDashboardId - Defines the unique id of the multitab dashboard
     * @param {string} callBackFn - It denotes the callback method name that must be defined. It would returns the updated comments as arguments.
     */
    editWidgetComment(arg, callBackFn) {
        this.deprecationMessage('editWidgetComment');
        const that = this;
        const regex = /^(?:\{{0,1}(?:[0-9a-fA-F]){8}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){4}-(?:[0-9a-fA-F]){12}\}{0,1})$/;
        const isGuidDbrd = regex.exec(arg.dashboardId);
        const isGuidWidget = regex.exec(arg.widgetId);
        const isGuidMultiDbrd = arg.multitabDashboardId ? (regex.exec(arg.multitabDashboardId) ? true : false) : true;
        if (isGuidWidget && isGuidDbrd && isGuidMultiDbrd && !this._isEmptyOrSpaces(arg.content) && !this._isEmptyOrSpaces(arg.commentId)) {
            const isoStr = new Date().toISOString();
            const data = {
                'ItemType': 'widget',
                'Comment': arg.content,
                'CommentId': arg.commentId,
                'ItemId': arg.widgetId,
                'DashboardItemId': arg.dashboardId,
                'ParentItemId': arg.multitabDashboardId,
                'CommentAction': 1, // To edit comment in server
                'CurrentDate': isoStr, // Current time
                'Url': this.dashboardUrl
            };
            var token = this._validatetoken(this.accessToken);
            bbEmbed.ajax({
                async: false,
                type: 'POST',
                url: this.dashboardServerApiUrl + '/comments/operation',
                headers: {
                    'Authorization': token
                },
                data: JSON.stringify(data),
                contentType: 'application/json',
                success: function (result) {
                    if (result.Status) {
                        that.commentsArgs['StatusMessage'] = result.StatusMessage;
                        that.deprecated = false;
                        that.getComments('widget', arg, callBackFn);
                    }
                },
                error: function (jqXHR) { that.ajaxErrorFnc(jqXHR); }
            });
        }
        else {
            if (!isGuidDbrd || !isGuidMultiDbrd || !isGuidWidget) {
                console.error(embeddingLocalization_1.errorMessages['InvalidDbrdAndWidgetID']);
            }
            else if (this._isEmptyOrSpaces(arg.commentId)) {
                console.error(embeddingLocalization_1.errorMessages['InvalidCommentID']);
            }
            else if (this._isEmptyOrSpaces(arg.content)) {
                console.error(embeddingLocalization_1.errorMessages['InvalidCommentText']);
            }
        }
    }
    ajaxErrorFnc(jqXHR) {
        let msg = '';
        if (jqXHR.status == 0) {
            msg = embeddingLocalization_1.errorMessages['NetworkIssue'];
        }
        else if (jqXHR.status == 404) {
            if (jqXHR.statusText == 'Not Found') {
                msg = embeddingLocalization_1.errorMessages['ViewIDNotFound'];
            }
            else {
                msg = embeddingLocalization_1.errorMessages['PageNotFound'];
            }
        }
        else if (jqXHR.status == 500) {
            msg = embeddingLocalization_1.errorMessages['InternalServerError'];
        }
        else {
            msg = embeddingLocalization_1.errorMessages['UncaughtError'] + jqXHR.responseText;
        }
        if (!this._isNullOrUndefined(this.embedOptions.events.onError) && this.embedOptions.events.onError != '') {
            this.onErrorClient(msg);
        }
        else {
            console.error(msg);
        }
    }
    setDefaultTheme(bgColor, textColor, iconColor) {
        bbEmbed('.e-tab-header.e-control.e-toolbar.e-lib.e-keyboard').css('color', iconColor);
        bbEmbed('.e-toolbar-item .e-tab-text').css('color', textColor);
        bbEmbed('.e-toolbar-item.e-active .e-tab-text').addClass('active-font-color');
        bbEmbed('.multitab-dbrd').css('background', bgColor);
        bbEmbed('.e-items.e-toolbar-items.e-lib.e-hscroll.e-control.e-touch .e-nav-arrow').css('color', iconColor);
    }
    _switchFullscreenMode(arg) {
        const embedElement = document.getElementById(arg.target.parent().attr('id').split('_embeddedbi')[0]);
        this.isFullscreen = false;
        if (!document.fullscreenElement && !document.mozFullScreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement) {
            if (embedElement.requestFullscreen) {
                embedElement.requestFullscreen();
            }
            else if (embedElement.msRequestFullscreen) {
                embedElement.msRequestFullscreen();
            }
            else if (embedElement.mozRequestFullScreen) {
                embedElement.mozRequestFullScreen();
            }
            else if (embedElement.webkitRequestFullscreen) {
                embedElement.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
            }
            else {
                if ('ActiveXObject' in window) {
                    const wscript = new ActiveXObject('Wscript.shell');
                    wscript.SendKeys('{F11}');
                    setTimeout(function () {
                        if ((screen.availHeight || screen.height - 30) <= window.innerHeight) {
                            bbEmbed('<style id="embed-fullscreen" type="text/css"> .hide-dashboard-icons #dashboard-refresh {  display: block !important; } .hide-dashboard-icons ul.options, .hide-dashboard-icons .su-pin, .hide-dashboard-icons .su-edit, .hide-dashboard-icons .bbi-dbrd-banner-link, .hide-dashboard-icons .bbi-dbrd-banner-menu, .hide-dashboard-icons .bbi-dbrd-banner-text-icon, .hide-dashboard-icons .bbi-dbrd-banner-widget-withoutcomments, .hide-dashboard-icons .bbi-dbrd-banner-widget-withcomments, .hide-dashboard-icons .bbi-dbrd-control-menu, .hide-dashboard-icons .e-dashboard-banner-menu, .hide-dashboard-icons .e-dashboard-banner-link, .hide-dashboard-icons .su-icon, .hide-dashboard-icons .bbi-dbrd-control-menu-icon, .hide-dashboard-icons .e-dashboard-banner-icon:not(#dashboard-fullscreen):not(#dashboard-refresh):not(#pinboard-fullscreen), .hide-dashboard-icons .e-dashboard-banner-description, .hide-dashboard-icons .server-banner-icon + .e-banner-verticalsplitline, .hide-dashboard-icons #dashboard_bannerPanel div a + .e-banner-verticalsplitline, .hide-dashboard-icons .bbi-dashboard-widget-menu { display: none !important; } .hide-dashboard-icons #dashboard { width: 100% !important; } .hide-embed-dashboard-icons .bbi-dbrd-banner-link, .hide-embed-dashboard-icons .bbi-dbrd-banner-menu, .hide-embed-dashboard-icons .bbi-dbrd-banner-text-icon, .hide-embed-dashboard-icons .bbi-dbrd-banner-widget-withoutcomments, .hide-embed-dashboard-icons .bbi-dbrd-banner-widget-withcomments, .hide-embed-dashboard-icons .bbi-dbrd-control-menu, .hide-embed-dashboard-icons .e-dashboard-banner-menu, .hide-embed-dashboard-icons .e-dashboard-banner-link, .hide-embed-dashboard-icons .e-dashboard-banner-icon:not(#dashboard-fullscreen):not(#dashboard-refresh):not(#dashboard_otheroption):not(#dashboard-view):not(#dashboard-comment):not(#dashboard_dashboardmenu), .hide-embed-dashboard-icons #dashboard_bannerPanel div a + .e-banner-verticalsplitline, .hide-embed-dashboard-icons .saved-view .su.cursor-pointer { display: none !important; } </style>').appendTo('head');
                            bbEmbed('body').addClass('hide-dashboard-icons');
                            bbEmbed('#dashboard-fullscreen').removeClass('su-maximize-1').addClass('su-minimize').attr('data-tooltip', 'Exit Fullscreen');
                        }
                        else {
                            bbEmbed('#embed-fullscreen').remove();
                            bbEmbed('body').removeClass('hide-dashboard-icons');
                            if (this.isMultiTab) {
                                bbEmbed('#' + this.embedOptions.embedContainerId).find('.multitab-dbrd').css('width', this.embedOptions.width);
                            }
                            bbEmbed('#dashboard-fullscreen').addClass('su-maximize-1').removeClass('su-minimize').attr('data-tooltip', 'Fullscreen');
                        }
                    }, 400);
                }
            }
        }
        else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
            else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
            else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            }
            else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            }
        }
    }
    _fullscreenExitHandler(boldBIObj) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w;
        if (!document.webkitIsFullScreen && !document.mozFullScreen && !document.msFullscreenElement) {
            bbEmbed('#embed-fullscreen').remove();
            bbEmbed('body').removeClass('hide-dashboard-icons');
            if (boldBIObj.isMultiTab) {
                bbEmbed('#' + boldBIObj.embedOptions.embedContainerId).find('.multitab-dbrd').css('width', '100%');
                bbEmbed('#' + boldBIObj.embedOptions.embedContainerId).find('.multitab-dbrd .e-content .e-active').find('#dashboard-fullscreen').addClass('su-maximize-1').removeClass('su-minimize').attr('data-tooltip', 'Fullscreen');
            }
            else {
                bbEmbed('#dashboard-fullscreen').addClass('su-maximize-1').removeClass('su-minimize').attr('data-tooltip', 'Fullscreen');
            }
            bbEmbed('#pinboard-fullscreen').addClass('su-maximize-1').removeClass('su-minimize').attr('data-tooltip', 'Fullscreen');
            bbEmbed('#server-app-container').attr('style', 'background-color: #f9f9f9; height:' + bbEmbed('#content-area').height() + 'px;overflow: hidden !important;min-height: 600px; width:' + boldBIObj.embedOptions.width + '');
            const viewSavedFilter = typeof ((_b = (_a = this.embedOptions.dashboardSettings) === null || _a === void 0 ? void 0 : _a.filterOverviewSettings) === null || _b === void 0 ? void 0 : _b.showViewSavedFilterIcon) === 'boolean' ? (_d = (_c = this.embedOptions.dashboardSettings) === null || _c === void 0 ? void 0 : _c.filterOverviewSettings) === null || _d === void 0 ? void 0 : _d.showViewSavedFilterIcon : (_h = (_g = (_f = (_e = this.embedOptions.settings) === null || _e === void 0 ? void 0 : _e.viewer) === null || _f === void 0 ? void 0 : _f.filterOverview) === null || _g === void 0 ? void 0 : _g.viewSavedFilter) !== null && _h !== void 0 ? _h : false;
            if (viewSavedFilter) {
                document.getElementById('remove-view-saved').innerHTML = '.bbi-dbrd-view-saved { display: block; }';
            }
        }
        else {
            const element = document.getElementById('remove-view-saved');
            const viewSavedFilter = typeof ((_k = (_j = this.embedOptions.dashboardSettings) === null || _j === void 0 ? void 0 : _j.filterOverviewSettings) === null || _k === void 0 ? void 0 : _k.showViewSavedFilterIcon) === 'boolean' ? (_m = (_l = this.embedOptions.dashboardSettings) === null || _l === void 0 ? void 0 : _l.filterOverviewSettings) === null || _m === void 0 ? void 0 : _m.showViewSavedFilterIcon : (_r = (_q = (_p = (_o = this.embedOptions.settings) === null || _o === void 0 ? void 0 : _o.viewer) === null || _p === void 0 ? void 0 : _p.filterOverview) === null || _q === void 0 ? void 0 : _q.viewSavedFilter) !== null && _r !== void 0 ? _r : false;
            if (viewSavedFilter) {
                if (!element) {
                    const style = document.createElement('style');
                    style.type = 'text/css';
                    style.id = 'remove-view-saved';
                    const attr = '.bbi-dbrd-view-saved{display:none}';
                    style.appendChild(document.createTextNode(attr));
                    document.head.appendChild(style);
                }
                else {
                    document.getElementById('remove-view-saved').innerHTML = '.bbi-dbrd-view-saved { display: none; }';
                }
            }
            this.isFullscreen = true;
            const refreshEnabled = typeof ((_s = this.embedOptions.dashboardSettings) === null || _s === void 0 ? void 0 : _s.showRefresh) === 'boolean' ? (_t = this.embedOptions.dashboardSettings) === null || _t === void 0 ? void 0 : _t.showRefresh : (_w = (_v = (_u = this.embedOptions.settings) === null || _u === void 0 ? void 0 : _u.viewer) === null || _v === void 0 ? void 0 : _v.refresh) !== null && _w !== void 0 ? _w : true;
            const displayVal = (refreshEnabled) ? 'block !important' : 'none !important';
            bbEmbed('<style id="embed-fullscreen" type="text/css"> .hide-dashboard-icons #dashboard-refresh { display:' + displayVal + '; } .hide-dashboard-icons ul.options, .hide-dashboard-icons .su-pin, .hide-dashboard-icons .su-edit, .hide-dashboard-icons .bbi-dbrd-banner-link, .hide-dashboard-icons .bbi-dbrd-banner-menu, .hide-dashboard-icons .bbi-dbrd-banner-text-icon, .hide-dashboard-icons .bbi-dbrd-banner-widget-withoutcomments, .hide-dashboard-icons .bbi-dbrd-banner-widget-withcomments, .hide-dashboard-icons .bbi-dbrd-control-menu, .hide-dashboard-icons .e-dashboard-banner-menu, .hide-dashboard-icons .e-dashboard-banner-link, .hide-dashboard-icons .su-icon, .hide-dashboard-icons .bbi-dbrd-control-menu-icon, .hide-dashboard-icons .e-dashboard-banner-icon:not(#dashboard-fullscreen):not(#dashboard-refresh):not(#pinboard-fullscreen), .hide-dashboard-icons .e-dashboard-banner-description, .hide-dashboard-icons .server-banner-icon + .e-banner-verticalsplitline, .hide-dashboard-icons #dashboard_bannerPanel div a + .e-banner-verticalsplitline, .hide-dashboard-icons .bbi-dashboard-widget-menu { display: none !important; } .hide-dashboard-icons #dashboard { width: 100% !important; } .hide-embed-dashboard-icons .bbi-dbrd-banner-link, .hide-embed-dashboard-icons .bbi-dbrd-banner-menu, .hide-embed-dashboard-icons .bbi-dbrd-banner-text-icon, .hide-embed-dashboard-icons .bbi-dbrd-banner-widget-withoutcomments, .hide-embed-dashboard-icons .bbi-dbrd-banner-widget-withcomments, .hide-embed-dashboard-icons .bbi-dbrd-control-menu, .hide-embed-dashboard-icons .e-dashboard-banner-menu, .hide-embed-dashboard-icons .e-dashboard-banner-link, .hide-embed-dashboard-icons .e-dashboard-banner-icon:not(#dashboard-fullscreen):not(#dashboard-refresh):not(#dashboard_otheroption):not(#dashboard-view):not(#dashboard-comment):not(#dashboard_dashboardmenu), .hide-embed-dashboard-icons #dashboard_bannerPanel div a + .e-banner-verticalsplitline, .hide-embed-dashboard-icons .saved-view .su.cursor-pointer { display: none !important; } </style>').appendTo('head');
            bbEmbed('body').addClass('hide-dashboard-icons');
            if (boldBIObj.isMultiTab) {
                bbEmbed('#' + boldBIObj.embedOptions.embedContainerId).find('.multitab-dbrd .e-content .e-active').find('#dashboard-fullscreen').removeClass('su-maximize-1').addClass('su-minimize').attr('data-tooltip', 'Exit Fullscreen');
            }
            else {
                bbEmbed('#dashboard-fullscreen').removeClass('su-maximize-1').addClass('su-minimize').attr('data-tooltip', 'Exit Fullscreen');
            }
            bbEmbed('#pinboard-fullscreen').removeClass('su-maximize-1').addClass('su-minimize').attr('data-tooltip', 'Exit Fullscreen');
            bbEmbed('#server-app-container').attr('style', 'background-color: #f9f9f9; overflow: auto !important');
        }
    }
    _onBoldBIDashboardBeforeWidgetIconRendered(arg) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
        const showMaximize = typeof ((_a = this.embedOptions.widgetSettings) === null || _a === void 0 ? void 0 : _a.showMaximize) === 'boolean'
            ? this.embedOptions.widgetSettings.showMaximize
            : (_d = (_c = (_b = this.embedOptions.settings) === null || _b === void 0 ? void 0 : _b.widget) === null || _c === void 0 ? void 0 : _c.maximize) !== null && _d !== void 0 ? _d : true;
        const showFilter = typeof ((_e = this.embedOptions.widgetSettings) === null || _e === void 0 ? void 0 : _e.showFilter) === 'boolean'
            ? this.embedOptions.widgetSettings.showFilter
            : (_h = (_g = (_f = this.embedOptions.settings) === null || _f === void 0 ? void 0 : _f.widget) === null || _g === void 0 ? void 0 : _g.filter) !== null && _h !== void 0 ? _h : true;
        if (!showMaximize) {
            arg.iconsinformation = this._arraySlice(arg.iconsinformation, 'name', 'maximize');
        }
        if (!showFilter) {
            arg.iconsinformation = this._arraySlice(arg.iconsinformation, 'name', 'filter');
        }
        if (this.dashboardWidgetExports.widget.showExport === false || (!this.dashboardWidgetExports.export.excel && !this.dashboardWidgetExports.export.image && !this.dashboardWidgetExports.export.pdf && !this.dashboardWidgetExports.export.csv)) {
            arg.iconsinformation = this._arraySlice(arg.iconsinformation, 'name', 'export');
            if (!this._isNullOrUndefined(arg.widgetInformation) &&
                !this._isNullOrUndefined(arg.widgetInformation.widgetJson) &&
                !this._isNullOrUndefined(arg.widgetInformation.widgetJson.ContainerSettings) &&
                (!arg.widgetInformation.widgetJson.ContainerSettings.ViewData || arg.widgetInformation.widgetJson.ContainerSettings.ViewActionData == 1)) {
                arg.iconsinformation = this._arraySlice(arg.iconsinformation, 'name', 'menu');
            }
        }
        if (this.dashboardWidgetExports.widget.showMoreOption == false) {
            arg.iconsinformation = this._arraySlice(arg.iconsinformation, 'name', 'menu');
        }
        const serverFnc = window[this.beforeWidgetIconRenderedFn];
        if (serverFnc instanceof Function) {
            serverFnc.call(this, arg);
        }
        const clientFnc = window[(_k = (_j = this.embedOptions.events) === null || _j === void 0 ? void 0 : _j.widget) === null || _k === void 0 ? void 0 : _k.beforeToolBarItemsRender];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_m = (_l = this.embedOptions.events) === null || _l === void 0 ? void 0 : _l.widget) === null || _m === void 0 ? void 0 : _m.beforeToolBarItemsRender) instanceof Function) {
            (_p = (_o = this.embedOptions.events) === null || _o === void 0 ? void 0 : _o.widget) === null || _p === void 0 ? void 0 : _p.beforeToolBarItemsRender.call(this, arg);
        }
    }
    _onBoldBIBeforeControlMenuOpen(arg) {
        var _a, _b, _c, _d, _e, _f;
        if (this.dashboardWidgetExports.widget.showExport === false || (!this.dashboardWidgetExports.export.excel && !this.dashboardWidgetExports.export.image && !this.dashboardWidgetExports.export.pdf && !this.dashboardWidgetExports.export.csv)) {
            arg.menuItems = this._arraySlice(arg.menuItems, 'id', 'export');
        }
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.widget) === null || _b === void 0 ? void 0 : _b.beforeContextMenuRender];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.widget) === null || _d === void 0 ? void 0 : _d.beforeContextMenuRender) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.widget) === null || _f === void 0 ? void 0 : _f.beforeContextMenuRender.call(this, arg);
        }
    }
    _onBoldBIBeforeDashboardMobileMenuOpen(arg) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
        const refreshEnabled = typeof ((_a = this.embedOptions.dashboardSettings) === null || _a === void 0 ? void 0 : _a.showRefresh) === 'boolean' ? (_b = this.embedOptions.dashboardSettings) === null || _b === void 0 ? void 0 : _b.showRefresh : (_e = (_d = (_c = this.embedOptions.settings) === null || _c === void 0 ? void 0 : _c.viewer) === null || _d === void 0 ? void 0 : _d.refresh) !== null && _e !== void 0 ? _e : true;
        const dashboardParameter = typeof ((_f = this.embedOptions.dashboardSettings) === null || _f === void 0 ? void 0 : _f.showDashboardParameter) === 'boolean' ? this.embedOptions.dashboardSettings.showDashboardParameter : (_j = (_h = (_g = this.embedOptions.settings) === null || _g === void 0 ? void 0 : _g.viewer) === null || _h === void 0 ? void 0 : _h.dashboardParameter) !== null && _j !== void 0 ? _j : true;
        if (dashboardParameter == false || !refreshEnabled || this.dashboardWidgetExports.dashboard.showExport == false) {
            for (let i = arg.menuItems.length - 1; i >= 0; i--) {
                if ((dashboardParameter == false && arg.menuItems[`${i}`].id == 'dashboardparameters') || (!refreshEnabled && arg.menuItems[`${i}`].id == 'refreshDashboard') || (this.dashboardWidgetExports.dashboard.showExport == false && arg.menuItems[`${i}`].id == 'export')) {
                    arg.menuItems.splice(i, 1);
                }
            }
        }
        const clientFnc = window[(_l = (_k = this.embedOptions.events) === null || _k === void 0 ? void 0 : _k.viewer) === null || _l === void 0 ? void 0 : _l.beforeMobileMenuOpen];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_o = (_m = this.embedOptions.events) === null || _m === void 0 ? void 0 : _m.viewer) === null || _o === void 0 ? void 0 : _o.beforeMobileMenuOpen) instanceof Function) {
            (_q = (_p = this.embedOptions.events) === null || _p === void 0 ? void 0 : _p.viewer) === null || _q === void 0 ? void 0 : _q.beforeMobileMenuOpen.call(this, arg);
        }
    }
    _onBoldBIAjaxBeforeLoad(arg) {
        const clientFnc = window[this.embedOptions.events.onAjaxStart];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (this.embedOptions.events.onAjaxStart instanceof Function) {
            this.embedOptions.events.onAjaxStart.call(this, arg);
        }
    }
    _onBoldBIbeforeDesignerToolbarButtonsRendered(arg) {
        var _a, _b, _c, _d, _e, _f;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.designer) === null || _b === void 0 ? void 0 : _b.beforeToolbarButtonsRender];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.designer) === null || _d === void 0 ? void 0 : _d.beforeToolbarButtonsRender) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.designer) === null || _f === void 0 ? void 0 : _f.beforeToolbarButtonsRender.call(this, arg);
        }
    }
    _onBoldBIbeforeDatasourceToolbarButtonsRendered(arg) {
        var _a, _b, _c, _d, _e, _f;
        for (let i = arg.toolbarButtons.length - 1; i >= 0; i--) {
            if (arg.toolbarButtons[`${i}`].elementId == this.embedOptions.embedContainerId + '_embeddedbi_continue_dashboard_button' || arg.toolbarButtons[`${i}`].elementId == this.embedOptions.embedContainerId + '_embeddedbi_editScheduleButton') {
                arg.toolbarButtons.splice(i, 1);
            }
            // For Datasource edit Mode.
            if (!this.isNewConnection && this.embedOptions.mode != BoldBI.Mode.Design) {
                if (arg.toolbarButtons[`${i}`].elementId == this.embedOptions.embedContainerId + '_embeddedbi_cancelButton') {
                    arg.toolbarButtons.splice(i, 1);
                }
            }
        }
        this.isNewConnection = false;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.datasource) === null || _b === void 0 ? void 0 : _b.beforeToolbarButtonsRender];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.datasource) === null || _d === void 0 ? void 0 : _d.beforeToolbarButtonsRender) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.datasource) === null || _f === void 0 ? void 0 : _f.beforeToolbarButtonsRender.call(this, arg);
        }
    }
    _onBoldBIbeforeDatasourceToolbarIconsRendered(arg) {
        var _a, _b, _c, _d, _e, _f;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.datasource) === null || _b === void 0 ? void 0 : _b.beforeToolbarIconsRender];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.datasource) === null || _d === void 0 ? void 0 : _d.beforeToolbarIconsRender) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.datasource) === null || _f === void 0 ? void 0 : _f.beforeToolbarIconsRender.call(this, arg);
        }
    }
    _onBoldBIbeforeDesignerToolbarIconsRendered(arg) {
        var _a, _b, _c, _d, _e, _f;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.designer) === null || _b === void 0 ? void 0 : _b.beforeToolbarIconsRender];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.designer) === null || _d === void 0 ? void 0 : _d.beforeToolbarIconsRender) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.designer) === null || _f === void 0 ? void 0 : _f.beforeToolbarIconsRender.call(this, arg);
        }
    }
    _onBoldBItoolbarClick(arg) {
        var _a, _b, _c;
        const mode = (_a = this.embedOptions) === null || _a === void 0 ? void 0 : _a.mode;
        const context = mode === 'design' ? 'designer' : mode === 'datasource' ? 'datasource' : null;
        if (!context)
            return;
        const handler = (_c = (_b = this.embedOptions.events) === null || _b === void 0 ? void 0 : _b[context]) === null || _c === void 0 ? void 0 : _c.onToolbarItemClick;
        if (typeof handler === 'string') {
            const clientFnc = window[handler];
            if (typeof clientFnc === 'function') {
                clientFnc.call(this, arg);
            }
        }
        if (typeof handler === 'function') {
            handler.call(this, arg);
        }
    }
    _onBoldBIbeforeWidgetItemsListed(arg) {
        var _a, _b, _c, _d, _e, _f;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.designer) === null || _b === void 0 ? void 0 : _b.beforeWidgetsListed];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.designer) === null || _d === void 0 ? void 0 : _d.beforeWidgetsListed) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.designer) === null || _f === void 0 ? void 0 : _f.beforeWidgetsListed.call(this, arg);
        }
    }
    _onBoldBIbeforeWidgetLayoutRender(arg) {
        var _a, _b, _c, _d, _e, _f;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.widget) === null || _b === void 0 ? void 0 : _b.beforeLayoutRender];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.widget) === null || _d === void 0 ? void 0 : _d.beforeLayoutRender) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.widget) === null || _f === void 0 ? void 0 : _f.beforeLayoutRender.call(this, arg);
        }
    }
    _onBoldBIDashboardWidgetIconClick(arg) {
        var _a, _b, _c, _d, _e, _f;
        this.viewDataWidgetContext = arg;
        const serverFnc = window[this.onWidgetIconClickFn];
        if (serverFnc instanceof Function) {
            serverFnc.call(this, arg);
        }
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.widget) === null || _b === void 0 ? void 0 : _b.onToolbarItemClick];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.widget) === null || _d === void 0 ? void 0 : _d.onToolbarItemClick) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.widget) === null || _f === void 0 ? void 0 : _f.onToolbarItemClick.call(this, arg);
        }
        this.viewDataWidgetContext = null;
    }
    _onBoldBIonControlMenuClick(arg) {
        var _a, _b, _c, _d, _e, _f;
        this.viewDataWidgetContext = arg;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.widget) === null || _b === void 0 ? void 0 : _b.onToolbarItemClick];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.widget) === null || _d === void 0 ? void 0 : _d.onToolbarItemClick) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.widget) === null || _f === void 0 ? void 0 : _f.onToolbarItemClick.call(this, arg);
        }
        this.viewDataWidgetContext = null;
    }
    _onBoldBIDashboardUpdatefavorite(arg) {
        const serverFnc = window[this.onFavoriteStateChangeFn];
        if (serverFnc instanceof Function) {
            serverFnc.call(this, arg);
        }
        const clientFnc = window[this.embedOptions.dashboardSettings.onFavoriteIconClick];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (this.embedOptions.dashboardSettings.onFavoriteIconClick instanceof Function) {
            this.embedOptions.dashboardSettings.onFavoriteIconClick.call(this, arg);
        }
    }
    _onBoldBIBeforeNavigateUrlLinking(arg) {
        var _a, _b, _c, _d, _e, _f;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.beforeUrlNavigation];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.viewer) === null || _d === void 0 ? void 0 : _d.beforeUrlNavigation) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.viewer) === null || _f === void 0 ? void 0 : _f.beforeUrlNavigation.call(this, arg);
        }
    }
    _onBoldBIBeforeViewdataIconRender(arg) {
        var _a, _b, _c, _d, _e, _f;
        const clientFnc = window[(_b = (_a = this.embedOptions.events) === null || _a === void 0 ? void 0 : _a.viewer) === null || _b === void 0 ? void 0 : _b.beforeViewDataRender];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (((_d = (_c = this.embedOptions.events) === null || _c === void 0 ? void 0 : _c.viewer) === null || _d === void 0 ? void 0 : _d.beforeViewDataRender) instanceof Function) {
            (_f = (_e = this.embedOptions.events) === null || _e === void 0 ? void 0 : _e.viewer) === null || _f === void 0 ? void 0 : _f.beforeViewDataRender.call(this, arg);
        }
    }
    _onBoldBIBeforeNavigateToDashboard(arg) {
        const clientFnc = window[this.embedOptions.beforeNavigateToDashboard];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (this.embedOptions.beforeNavigateToDashboard instanceof Function) {
            this.embedOptions.beforeNavigateToDashboard.call(this, arg);
        }
    }
    _onBoldBIAuthorizionComplete(arg) {
        const clientFnc = window[this.embedOptions.authorizationServer.authorizionComplete];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, arg);
        }
        if (this.embedOptions.authorizationServer.authorizionComplete instanceof Function) {
            this.embedOptions.authorizationServer.authorizionComplete.call(this, arg);
        }
    }
    _showLoader(container) {
        if (this.isMultipleWidgetMode) {
            this.embedOptions.embedContainerId = container;
        }
        const embedId = this.embedOptions.embedContainerId;
        const styleContent = `
        #${embedId} .viewer-blue-loader { display: block !important; }
        #${embedId} .loader-icon { display: block; left: 0 !important; position: relative; margin: 0 auto; width: 54px; height: 54px; }
        #${embedId} .loader-icon .circular { animation: rotate 2s linear infinite; height: 54px; width: 54px; position: relative; }
        #${embedId} .loader-icon .path { stroke-dasharray: 1,200; stroke-dashoffset: 0; animation: dash 1.5s ease-in-out infinite; stroke: #5592FB; stroke-linecap: square; }
        @keyframes rotate { 100% { transform: rotate(360deg); } }
        @keyframes dash {
            0% { stroke-dasharray: 1,200; stroke-dashoffset: 0; }
            50% { stroke-dasharray: 89,200; stroke-dashoffset: -35; }
            100% { stroke-dasharray: 89,200; stroke-dashoffset: -124; }
        }
        `;
        // Check if the style already exists
        if (![...document.head.querySelectorAll('style')].some(style => style.innerHTML.includes(`#${embedId} .viewer-blue-loader`))) {
            const loaderStyle = document.createElement('style');
            loaderStyle.innerHTML = styleContent;
            document.head.appendChild(loaderStyle);
        }
        const loader = '<div class="preloader-wrap viewer-blue-loader" style="display: none; width: ' + this.embedOptions.width + ';height: ' + this.embedOptions.height + '; top: 0; bottom: 0; z-index : 2;"> <div id="loader_image" align="center" style="position:relative;top:45%;"> <div class="loader-blue loader-icon" id="loader-icon"> <svg class="circular"> <circle class="path" cx="27" cy="27" r="20" fill="none" stroke-width="4" stroke-miterlimit="10"></circle> </svg> </div> </div> </div>';
        this._removeElement('embedded-bi-error');
        document.getElementById(this.embedOptions.embedContainerId).insertAdjacentHTML('afterbegin', loader);
    }
    // Authorization request body for authorizationServer.url (and the query for the server's own authorize endpoint).
    // Shared by _getAuthorizationToken and the early request (_startEarlyAuthorization) so both send the same query.
    _authorizationRequest(dashboardId) {
        const embedDbrdId = dashboardId ? dashboardId : this.embedOptions.dashboardId;
        const embedDbrdIds = this.embedOptions.dashboardIds.join(',');
        const embedDbrbPaths = this.embedOptions.dashboardPaths.join(',');
        let embedQueryString = 'embed_nonce=' + this._uuidv4Generator() +
            '&embed_dashboard_id=' + embedDbrdId +
            '&embed_dashboard_ids=' + embedDbrdIds +
            '&embed_dashboard_path=' + this.embedOptions.dashboardPath +
            '&embed_dashboard_paths=' + embedDbrbPaths +
            '&pinboard_name=' + (this.pinBoardRendered ? this.embedOptions.pinboardName : '') +
            '&embed_mode=' + this.embedOptions.mode +
            '&embed_timestamp=' + Math.round((new Date()).getTime() / 1000) +
            '&embed_expirationtime=' + this.embedOptions.expirationTime;
        if (this.embedOptions.anonymousToken.isEnabled) {
            const { groupName, userEmail, userIdentifier } = this.embedOptions.anonymousToken;
            const identity = this._isEmptyOrSpaces(userIdentifier) ? `embed_user_email=${userEmail}` : `embed_anonymous_user_id=${encodeURIComponent(userIdentifier)}`;
            embedQueryString += `&${identity}&embed_anonymous_token=true&embed_authorize_group=${groupName}`;
        }
        if (this.embedOptions.embedUserUsername !== undefined) {
            const username = encodeURIComponent(this.embedOptions.embedUserUsername);
            embedQueryString += `&embed_user_username=${username}`;
        }
        if (this.embedOptions.viewId) {
            embedQueryString = embedQueryString +
                '&embed_dashboardview_id=' + this.embedOptions.viewId;
        }
        else if (this.embedOptions.viewName) {
            embedQueryString = embedQueryString + '&embed_dashboardview_name=' + this.embedOptions.viewName;
        }
        if (this.isWidgetMode) {
            if (this.isMultipleWidgetMode == false) {
                embedQueryString = embedQueryString +
                    '&embed_widget_isenabled=' + this.isWidgetMode +
                    '&embed_widget_name=' + this.widgetName;
            }
            else {
                const multipleWidgetList = [];
                this.embedOptions.widgetList.forEach(function (widgetDetails) {
                    multipleWidgetList.push(widgetDetails.widgetName.toLowerCase());
                });
                embedQueryString = embedQueryString +
                    '&embed_widget_isenabled=' + this.isWidgetMode +
                    '&embed_widget_list=' + multipleWidgetList;
            }
        }
        if (this.isMultiTab) {
            embedQueryString = embedQueryString +
                '&isMultiTab=' + this.isMultiTab;
        }
        if (!this._isEmptyOrSpaces(this.embedOptions.datasourceId)) {
            embedQueryString = embedQueryString +
                '&embed_datasource_id=' + this.embedOptions.datasourceId;
        }
        else if (!this._isEmptyOrSpaces(this.embedOptions.datasourceName)) {
            embedQueryString = embedQueryString +
                '&embed_datasource_name=' + this.embedOptions.datasourceName;
        }
        const data = {
            embedQuerString: encodeURI(embedQueryString),
            embedQueryString: encodeURI(embedQueryString),
            dashboardServerApiUrl: this.dashboardServerApiUrl
        };
        return { query: embedQueryString, data };
    }
    _xhrRequestHelper(type, url, data, headers, callBackFn) {
        const that = this;
        const http = new XMLHttpRequest();
        http.open(type, url, true);
        http.responseType = 'json';
        http.setRequestHeader('Content-type', 'application/json');
        for (const key in headers) {
            if (Object.prototype.hasOwnProperty.call(headers, key)) {
                http.setRequestHeader(key, headers[`${key}`]);
            }
        }
        http.onreadystatechange = function () {
            if (http.readyState == 4 && http.status == 200) {
                const response = typeof http.response === 'object' ? http.response : JSON.parse(http.response);
                that._authorizeResponse = response;
                callBackFn.call(that, response);
            }
            else if (http.readyState == 4 && http.status == 404) {
                that._throwError(embeddingLocalization_1.errorMessages['ServerNotFound']);
            }
            else if (http.readyState == 4) {
                that._throwError(http.statusText);
            }
        };
        http.send(JSON.stringify(data));
    }
    _emptyHtml(elementID) {
        document.getElementById(elementID).innerHTML = '';
    }
    _removeElement(id) {
        const elem = document.getElementById(id);
        if (elem != null) {
            elem.parentNode.removeChild(elem);
        }
    }
    _uuidv4Generator() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            const r = Math.random() * 16 | 0;
            const v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
    _isEmptyOrSpaces(str) {
        return typeof (str) == 'undefined' || str == null || str.match(/^ *$/) != null;
    }
    _isNullOrUndefined(value) {
        return value == undefined || value == null;
    }
    _validateEmbedUsername(options) {
        var _a, _b, _c;
        if (options.embedUserUsername === undefined) {
            return;
        }
        if (typeof options.embedUserUsername !== 'string' || !options.embedUserUsername.trim()) {
            throw new Error(embeddingLocalization_1.errorMessages['InvalidEmbedUsername']);
        }
        const authorizationUrl = (_a = options.authorizationServer) === null || _a === void 0 ? void 0 : _a.url;
        if (typeof authorizationUrl !== 'string' || !authorizationUrl.trim() || options.environment === BoldBI.Environment.Cloud || options.enableDomainMasking ||
            options.token || options.embedToken || ((_b = options.anonymousToken) === null || _b === void 0 ? void 0 : _b.isEnabled) || options.embedType === BoldBI.EmbedType.IFrame ||
            this.useIframeForStrictCsp || options.iframeUrl || ((_c = options.settings) === null || _c === void 0 ? void 0 : _c.iframeUrl) || options.isPublicDashboard) {
            throw new Error(embeddingLocalization_1.errorMessages['EmbedUsernameAuthorization']);
        }
    }
    _validateAnonymousToken(options) {
        var _a;
        if (!((_a = options.anonymousToken) === null || _a === void 0 ? void 0 : _a.isEnabled)) {
            return;
        }
        // These values are appended to the signed query string as typed, so reserved characters could add fields.
        const { groupName, userEmail, userIdentifier } = options.anonymousToken;
        if (!this._isEmptyOrSpaces(userIdentifier) && !this._isEmptyOrSpaces(userEmail)) {
            throw new Error(embeddingLocalization_1.errorMessages['AnonymousSingleIdentity']);
        }
        if ([groupName, userEmail, userIdentifier].some(value => typeof value === 'string' && /[&=#+%]/.test(value))) {
            throw new Error(embeddingLocalization_1.errorMessages['InvalidAnonymousCharacters']);
        }
    }
    _isUrl(str) {
        let url;
        try {
            url = new URL(str);
        }
        catch (_) {
            return false;
        }
        return url.protocol == 'http:' || url.protocol == 'https:';
    }
    _throwError(errorMsg, embedContainerId) {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        embedContainerId = this._isEmptyOrSpaces(embedContainerId) ? this.embedOptions.embedContainerId : embedContainerId;
        if (embedContainerId === this.embedOptions.embedContainerId) {
            const stop = this.earlyFeedbackDisplay, pending = this.earlyFeedbackProjection;
            this.earlyFeedbackDisplay = null;
            this.earlyFeedbackProjection = null;
            try {
                if (stop) {
                    stop();
                }
            }
            catch (_) { /* Preserve the original SDK error. */ }
            try {
                if (pending) {
                    pending.abort();
                }
            }
            catch (_) { /* Preserve the original SDK error. */ }
        }
        const hideErrorMessageValue = typeof this.embedOptions.hideErrorMessage === 'boolean' ? this.embedOptions.hideErrorMessage : (_b = (_a = this.embedOptions.settings) === null || _a === void 0 ? void 0 : _a.hideErrorMessage) !== null && _b !== void 0 ? _b : false;
        const showErrorMessage = !hideErrorMessageValue;
        if (embedContainerId) {
            if (errorMsg && typeof errorMsg === 'string') {
                errorMsg = errorMsg.replace(/^BoldBI Embedded:\s*/, '');
            }
            else if (errorMsg && typeof errorMsg.message === 'string') {
                errorMsg = errorMsg.message.replace(/^BoldBI Embedded:\s*/, '');
            }
            const customBrand = ((_e = (_d = (_c = this.embedOptions) === null || _c === void 0 ? void 0 : _c.settings) === null || _d === void 0 ? void 0 : _d.brand) === null || _e === void 0 ? void 0 : _e.name) ? this.embedOptions.settings.brand.name : 'BoldBI Embedded';
            this._removeElementsClass(embedContainerId, '.preloader-wrap', 'viewer-blue-loader');
            if (showErrorMessage) {
                const errorMessage = '<div id="embedded-bi-error" style="display:table;height:100%;width:100%;"><div style="display: table-cell;vertical-align: middle;text-align: center;"><div style="display: inline-block;"><img src=' + this.errorImage + ' style="float: left"/><div style="float: left;margin-left: 10px;line-height: 20px;">' + customBrand + ':' + errorMsg + '</div></div>';
                const container = document.getElementById(embedContainerId);
                if (container) {
                    container.innerHTML = errorMessage;
                }
            }
        }
        else {
            if (showErrorMessage) {
                alert(errorMsg);
            }
        }
        if (!this._isNullOrUndefined(this.embedOptions.events.onError) && this.embedOptions.events.onError != '') {
            const errormessage = ((_h = (_g = (_f = this.embedOptions) === null || _f === void 0 ? void 0 : _f.settings) === null || _g === void 0 ? void 0 : _g.brand) === null || _h === void 0 ? void 0 : _h.name) ? new Error(this.embedOptions.settings.brand.name + ':' + errorMsg) : new Error(embeddingLocalization_1.errorMessages['BoldBIEmbedded'] + errorMsg);
            this.onErrorClient(errormessage);
        }
        else {
            throw new Error(embeddingLocalization_1.errorMessages['BoldBIEmbedded'] + errorMsg);
        }
    }
    //The method uses to passes the client side error.
    onErrorClient(errorMessage) {
        const errorDetail = {
            errorStatus: true,
            StatusMessage: errorMessage,
            StatusCode: 500
        };
        const clientFnc = window[this.embedOptions.events.onError];
        if (clientFnc instanceof Function) {
            clientFnc.call(this, errorDetail);
        }
        if (this.embedOptions.events.onError instanceof Function) {
            this.embedOptions.events.onError.call(this, errorDetail);
        }
    }
    // Pending early feedback keeps the basic loader visible until it mounts or
    // falls back; its settlement then removes exactly these loaders.
    _removeBlueLoaderUnlessEarlyFeedbackPending(embedContainerId) {
        const deferral = this.earlyFeedbackLoaderDeferral;
        const container = document.getElementById(embedContainerId);
        if (deferral && container && embedContainerId === this.embedOptions.embedContainerId) {
            container.querySelectorAll('.preloader-wrap').forEach((node) => { deferral.nodes.push(node); });
            return;
        }
        this._removeElementsClass(embedContainerId, '.preloader-wrap', 'viewer-blue-loader');
    }
    _removeElementsClass(id, childElement, targeClass) {
        let nodeList = [];
        if (this._isEmptyOrSpaces(id)) {
            nodeList = document.querySelector(childElement);
        }
        else if (this._isEmptyOrSpaces(childElement)) {
            nodeList.push(document.getElementById(id));
        }
        else {
            const parentElement = document.getElementById(id);
            nodeList = parentElement ? parentElement.querySelectorAll(childElement) : [];
        }
        nodeList.forEach(function (element) {
            this._removeClass(element, targeClass);
        }.bind(this));
    }
    _hasClass(el, className) {
        if (el.classList) {
            return el.classList.contains(className);
        }
        const regex = RegExp;
        return !!el.className.match(new regex('(\\s|^)' + className + '(\\s|$)'));
    }
    _addClass(el, className) {
        if (el.classList) {
            el.classList.add(className);
        }
        else if (!this._hasClass(el, className)) {
            el.className += ' ' + className;
        }
    }
    _removeClass(el, className) {
        if (el.classList) {
            el.classList.remove(className);
        }
        else if (this._hasClass(el, className)) {
            const regex = RegExp;
            const reg = new regex('(\\s|^)' + className + '(\\s|$)');
            el.className = el.className.replace(reg, ' ');
        }
    }
    _arraySlice(arr, key, value) {
        arr.forEach(function (item, index, object) {
            if (item[`${key}`] == value) {
                object.splice(index, 1);
            }
        }.bind(this));
        return arr;
    }
    _getFilterData(filterQuery) {
        const processData = { masterData: [] };
        const decryptfilterParam = decodeURI(filterQuery).
            replace(/~&~/g, String.fromCharCode(251) + String.fromCharCode(251)).
            replace(/~=~/g, String.fromCharCode(250) + String.fromCharCode(250)).
            replace(/~[?]~/g, String.fromCharCode(253) + String.fromCharCode(253)).
            replace(/~[/]~/g, String.fromCharCode(254) + String.fromCharCode(254)).
            replace(/&&/g, '&').
            replace(/&/g, '|,|').
            replace(/=/g, '|:|').
            replace(/~,~/g, String.fromCharCode(252) + String.fromCharCode(252));
        const splitFilterParamObj = decryptfilterParam.split('|,|');
        for (let index = 0; index < splitFilterParamObj.length; index++) {
            const splitFilterQuery = splitFilterParamObj[`${index}`].split('|:|');
            if (splitFilterQuery.length >= 2 && splitFilterQuery[0].trim().toUpperCase() == 'FILTERQUERY') {
                const filterValue = splitFilterQuery[1];
                const filterData = bbEmbed.parseJSON(filterValue);
                if (filterData != '' && filterData.length != 0) {
                    processData.masterData = this._lengthensSelectedFilterInfo(filterData);
                    this._unEscapeSelectedFilterDataforURLFilter(processData.masterData);
                }
                continue;
            }
        }
        return this._createFilterCollection(processData.masterData);
    }
    _createFilterCollection(masterdata) {
        if (masterdata) {
            const collection = [];
            masterdata.forEach(function (filter) {
                let columnName = filter.ColumnName;
                let values = [];
                if (filter.InitialDateFilter.DisplayDateFilterList.length > 0) {
                    values = filter.InitialDateFilter.DisplayDateFilterList;
                    if (filter.IsRange) {
                        values = [values[0] + ' - ' + values[1]];
                    }
                }
                if (filter.InitialMeasureFilter.Values.length > 0) {
                    values = filter.InitialMeasureFilter.Values;
                }
                if (filter.InitialDimensionFilter.Text.length > 0) {
                    values = filter.InitialDimensionFilter.Text;
                    columnName = columnName + ' (' + filter.InitialDimensionFilter.DimesnionFilterCondition + ')';
                }
                if (filter.InitialDimensionFilter.Text.length > 0) {
                    values = filter.InitialDimensionFilter.Text;
                }
                collection.push({ 'ColumnName': columnName, 'Values': values });
            }.bind(this));
            return collection;
        }
    }
    _lengthensSelectedFilterInfo(shortenFilterInfoList) {
        const unMinifiedList = [];
        const shortenListLen = shortenFilterInfoList.length;
        for (let index = 0; index < shortenListLen; index++) {
            const minObj = shortenFilterInfoList[`${index}`];
            const unMinifyObj = new SelectedFilterValue();
            if (this._hasValue(minObj, shortenEnum.UniqueColumnName)) {
                unMinifyObj[lengthenEnum.UniqueColumnName] = minObj[shortenEnum.UniqueColumnName];
            }
            if (this._hasValue(minObj, shortenEnum.ReportName)) {
                unMinifyObj[lengthenEnum.ReportName] = minObj[shortenEnum.ReportName];
            }
            if (this._hasValue(minObj, shortenEnum.IsStdDateTime)) {
                unMinifyObj[lengthenEnum.IsStdDateTime] = minObj[shortenEnum.IsStdDateTime];
            }
            if (this._hasValue(minObj, shortenEnum.IsRange)) {
                unMinifyObj[lengthenEnum.IsRange] = minObj[shortenEnum.IsRange];
            }
            if (this._hasValue(minObj, shortenEnum.IsGroupBarFilter)) {
                unMinifyObj[lengthenEnum.IsGroupBarFilter] = minObj[shortenEnum.IsGroupBarFilter];
            }
            if (this._hasValue(minObj, shortenEnum.IsMultiSelection)) {
                unMinifyObj[lengthenEnum.IsMultiSelection] = minObj[shortenEnum.IsMultiSelection];
            }
            if (this._hasValue(minObj, shortenEnum.ColumnName)) {
                unMinifyObj[lengthenEnum.ColumnName] = minObj[shortenEnum.ColumnName];
            }
            if (this._hasValue(minObj, shortenEnum.FieldId)) {
                unMinifyObj[lengthenEnum.FieldId] = minObj[shortenEnum.FieldId];
            }
            if (this._hasValue(minObj, shortenEnum.IsPoPWidget)) {
                unMinifyObj[lengthenEnum.IsPoPWidget] = minObj[shortenEnum.IsPoPWidget];
            }
            if (this._hasValue(minObj, shortenEnum.InitialDateFilter)) {
                if (this._hasValue(minObj[shortenEnum.InitialDateFilter], shortenEnum.DateFilterCondition)) {
                    unMinifyObj.InitialDateFilter[lengthenEnum.DateFilterCondition] =
                        minObj[shortenEnum.InitialDateFilter][shortenEnum.DateFilterCondition];
                }
                if (this._hasValue(minObj[shortenEnum.InitialDateFilter], shortenEnum.DateFilterList)) {
                    unMinifyObj.InitialDateFilter[lengthenEnum.DateFilterList] =
                        minObj[shortenEnum.InitialDateFilter][shortenEnum.DateFilterList];
                }
                if (this._hasValue(minObj[shortenEnum.InitialDateFilter], shortenEnum.DateFilterType)) {
                    unMinifyObj.InitialDateFilter[lengthenEnum.DateFilterType] =
                        minObj[shortenEnum.InitialDateFilter][shortenEnum.DateFilterType];
                }
                if (this._hasValue(minObj[shortenEnum.InitialDateFilter], shortenEnum.DisplayDateFilterList)) {
                    unMinifyObj.InitialDateFilter[lengthenEnum.DisplayDateFilterList] =
                        minObj[shortenEnum.InitialDateFilter][shortenEnum.DisplayDateFilterList];
                }
                if (this._hasValue(minObj[shortenEnum.InitialDateFilter], shortenEnum.DateFormat)) {
                    unMinifyObj.InitialDateFilter[lengthenEnum.DateFormat] =
                        minObj[shortenEnum.InitialDateFilter][shortenEnum.DateFormat];
                }
                if (this._hasValue(minObj[shortenEnum.InitialDateFilter], shortenEnum.SelectedRangeforRelativeFilter)) {
                    unMinifyObj.InitialDateFilter[lengthenEnum.SelectedRangeforRelativeFilter] =
                        minObj[shortenEnum.InitialDateFilter][shortenEnum.SelectedRangeforRelativeFilter];
                }
            }
            if (this._hasValue(minObj, shortenEnum.InitialDimensionFilter)) {
                if (this._hasValue(minObj[shortenEnum.InitialDimensionFilter], shortenEnum.DimesnionFilterCondition)) {
                    unMinifyObj.InitialDimensionFilter[lengthenEnum.DimesnionFilterCondition] =
                        minObj[shortenEnum.InitialDimensionFilter][shortenEnum.DimesnionFilterCondition];
                }
                if (this._hasValue(minObj[shortenEnum.InitialDimensionFilter], shortenEnum.Text)) {
                    unMinifyObj.InitialDimensionFilter[lengthenEnum.Text] = minObj[shortenEnum.InitialDimensionFilter][shortenEnum.Text];
                }
            }
            if (this._hasValue(minObj, shortenEnum.InitialMeasureFilter)) {
                if (this._hasValue(minObj[shortenEnum.InitialMeasureFilter], shortenEnum.MeasureFilterCondition)) {
                    unMinifyObj.InitialMeasureFilter[lengthenEnum.MeasureFilterCondition] =
                        minObj[shortenEnum.InitialMeasureFilter][shortenEnum.MeasureFilterCondition];
                }
                if (this._hasValue(minObj[shortenEnum.InitialMeasureFilter], shortenEnum.Values)) {
                    unMinifyObj.InitialMeasureFilter[lengthenEnum.Values] = minObj[shortenEnum.InitialMeasureFilter][shortenEnum.Values];
                }
            }
            if (this._hasValue(minObj, shortenEnum.PoPFilter)) {
                if (this._hasValue(minObj[shortenEnum.PoPFilter], shortenEnum.DateFieldId)) {
                    unMinifyObj.PoPFilter[lengthenEnum.DateFieldId] = minObj[shortenEnum.PoPFilter][shortenEnum.DateFieldId];
                }
                if (this._hasValue(minObj[shortenEnum.PoPFilter], shortenEnum.PrimaryType)) {
                    unMinifyObj.PoPFilter[lengthenEnum.PrimaryType] = minObj[shortenEnum.PoPFilter][shortenEnum.PrimaryType];
                }
                if (this._hasValue(minObj[shortenEnum.PoPFilter], shortenEnum.SecondaryType)) {
                    unMinifyObj.PoPFilter[lengthenEnum.SecondaryType] = minObj[shortenEnum.PoPFilter][shortenEnum.SecondaryType];
                }
                if (this._hasValue(minObj[shortenEnum.PoPFilter], shortenEnum.PrimaryCustomRange)) {
                    unMinifyObj.PoPFilter[lengthenEnum.PrimaryCustomRange][lengthenEnum.StartRange] = minObj[shortenEnum.PoPFilter][shortenEnum.PrimaryCustomRange][shortenEnum.StartRange];
                    unMinifyObj.PoPFilter[lengthenEnum.PrimaryCustomRange][lengthenEnum.EndRange] = minObj[shortenEnum.PoPFilter][shortenEnum.PrimaryCustomRange][shortenEnum.EndRange];
                }
                if (this._hasValue(minObj[shortenEnum.PoPFilter], shortenEnum.SecondaryCustomRange)) {
                    if (minObj[shortenEnum.PoPFilter][shortenEnum.SecondaryCustomRange].length > 0) {
                        unMinifyObj.PoPFilter[lengthenEnum.SecondaryCustomRange][0][lengthenEnum.StartRange] = minObj[shortenEnum.PoPFilter][shortenEnum.SecondaryCustomRange][0][shortenEnum.StartRange];
                        unMinifyObj.PoPFilter[lengthenEnum.SecondaryCustomRange][0][lengthenEnum.EndRange] = minObj[shortenEnum.PoPFilter][shortenEnum.SecondaryCustomRange][0][shortenEnum.EndRange];
                    }
                }
            }
            if (this._hasValue(unMinifyObj, lengthenEnum.UniqueColumnName) && this._hasValue(unMinifyObj, lengthenEnum.ReportName)) {
                unMinifiedList.push(unMinifyObj);
            }
        }
        return unMinifiedList;
    }
    _hasValue(filterObj, property) {
        return !this._isNullOrUndefined(filterObj) && !this._isNullOrUndefined(filterObj[`${property}`]);
    }
    _unEscapeSelectedFilterDataforURLFilter(filterInfoList) {
        for (let index = 0; index < filterInfoList.length; index++) {
            const filterInfo = filterInfoList[`${index}`];
            if ((!this._isNullOrUndefined(filterInfo.InitialDimensionFilter.Text) && filterInfo.InitialDimensionFilter.Text.length != 0)) {
                for (let i = 0; i < filterInfo.InitialDimensionFilter.Text.length; i++) {
                    filterInfo.InitialDimensionFilter.Text[`${i}`] = filterInfo.InitialDimensionFilter.Text[`${i}`].replaceAll(String.fromCharCode(252) + String.fromCharCode(252), ',').
                        replaceAll(String.fromCharCode(251) + String.fromCharCode(251), '&').
                        replaceAll(String.fromCharCode(250) + String.fromCharCode(250), '=').
                        replaceAll(String.fromCharCode(253) + String.fromCharCode(253), '?').
                        replaceAll(String.fromCharCode(254) + String.fromCharCode(254), '/');
                }
            }
        }
        return filterInfoList;
    }
    _getWidgetFilterInfo() {
        const widgetId = this._widgetsCollection;
        const widgetDetails = [];
        if (Array.isArray(widgetId) == true) {
            for (let i = 0; i < widgetId.length; i++) {
                let filtersDetails = BoldBI._gettinstance(document.getElementById(this.embedOptions.embedContainerId), 'embeddedBoldBIWidget_' + widgetId[`${i}`]);
                filtersDetails = Array.isArray(filtersDetails) ? filtersDetails : [filtersDetails];
                const filtervalue = [];
                let filterscolumn;
                for (let k = 0; k < filtersDetails.length; k++) {
                    if (filtersDetails[`${k}`].includes('=')) {
                        filterscolumn = {
                            columnName: filtersDetails[`${k}`].split('=')[0].toString(),
                            values: filtersDetails[`${k}`].split('=')[1].split(',')
                        };
                    }
                    else {
                        filterscolumn = {
                            values: filtersDetails
                        };
                    }
                    filtervalue[filtervalue.length] = filterscolumn;
                }
                const widgetValue = {
                    id: widgetId[`${i}`],
                    filters: filtervalue
                };
                widgetDetails[widgetDetails.length] = widgetValue;
            }
        }
        return widgetDetails;
    }
    _multipleWidgets(methodName, ...args) {
        const existingDashboardInstance = this._getDashboardInstance();
        if (!this._isNullOrUndefined(existingDashboardInstance)) {
            var multipleWidgetInstance = existingDashboardInstance.loadMultipleWidget.multipleWidgetInstanceCollection;
            for (let i = 0; i < multipleWidgetInstance.length; i++) {
                const currentInstance = multipleWidgetInstance[i].currentInstance;
                if (methodName == "widgets") {
                    if (multipleWidgetInstance[i].widgetId == args[0][0].id) {
                        currentInstance.model[methodName] = [];
                        currentInstance.option(methodName, ...args);
                    }
                }
                else if (methodName != "exportWidgetAsCsv" && methodName != "exportWidgetAsImage" && methodName != "exportWidgetAsExcel" && methodName != "exportWidgetAsPdf") {
                    if (typeof currentInstance[methodName] === 'function') {
                        currentInstance[methodName](...args);
                    }
                    else {
                        currentInstance.model[methodName] = "";
                        currentInstance.option(methodName, ...args);
                    }
                }
                else {
                    if (multipleWidgetInstance[i].widgetId == args[0] && typeof currentInstance[methodName] === 'function') {
                        const filteredArgs = args.slice(1);
                        currentInstance[methodName](...filteredArgs);
                    }
                }
            }
        }
    }
    applyStyles() {
        this.deprecated = false;
        this.addStyles();
    }
    addStyles() {
        this.deprecationMessage('addStyles');
        const that = this;
        that._loadDepedentFiles();
    }
    removeStyles() {
        this.deprecated = false;
        this.destroyStyles();
    }
    destroyStyles() {
        this.deprecationMessage('destroyStyles');
        const that = this;
        document.querySelectorAll('link').forEach(function (node) {
            that.cssFiles.forEach(function (file) {
                if (node.href.toLowerCase().indexOf(file.toLowerCase()) != -1) {
                    node.parentNode.removeChild(node);
                }
            });
        });
    }
    _validatetoken(token) {
        const tokenToValidate = token || this.authToken;
        const isJWTToken = this._isJwtFormat(tokenToValidate);
        return isJWTToken ? `bearer ${tokenToValidate}` : `basic ${tokenToValidate}`;
    }
    _isJwtFormat(token) {
        const jwtRegex = /^[A-Za-z0-9-_=]+?\.[A-Za-z0-9-_=]+?\.[A-Za-z0-9-_.+/=]*$/;
        return jwtRegex.test(token);
    }
    removeWidgetInstance(widgetId) {
        this.deprecationMessage('removeWidgetInstance');
        const ele = document.getElementById(this.embedOptions.embedContainerId);
        BoldBI._removewidgetinstance(ele, "embeddedBoldBIWidget_" + widgetId);
        this._widgetsCollection = this._widgetsCollection.filter(Id => Id !== widgetId);
    }
    static _putinstance(element, key, obj) {
        //_storage = new WeakMap();
        if (!BoldBI._storage.has(element)) {
            BoldBI._storage.set(element, new Map());
        }
        BoldBI._storage.get(element).set(key, obj);
    }
    static _gettinstance(element, key) {
        if (BoldBI._storage.has(element)) {
            return BoldBI._storage.get(element).get(key);
        }
    }
    static _hasinstance(element, key) {
        return BoldBI._storage.has(element) && BoldBI._storage.get(element).has(key);
    }
    static _removeinstance(element, key) {
        if (BoldBI._storage.has(element)) {
            const ret = BoldBI._storage.get(element).delete(key);
            if (BoldBI._storage.get(element).size != 0) {
                BoldBI._storage.delete(element);
            }
            return ret;
        }
    }
    static _removewidgetinstance(element, key) {
        if (BoldBI._storage.has(element)) {
            const ret = BoldBI._storage.get(element).delete(key);
            return ret;
        }
    }
}
exports.BoldBI = BoldBI;
BoldBI.Mode = enum_1.Mode;
BoldBI.EmbedType = enum_1.EmbedType;
BoldBI.Environment = enum_1.Environment;
BoldBI.Theme = enum_1.Theme;
BoldBI.WidgetPanelDisplayMode = enum_1.WidgetPanelDisplayMode;
BoldBI._storage = new WeakMap();
BoldBI._widgetsCollection = [];
class widgetBI {
    constructor() {
        this.containerID = '';
        this.widgetCollection = [];
        this.deprecated = true;
    }
    setFilterParameters(filters) {
        if (this.deprecated) {
            (0, sdk_deprecation_utils_1.deprecatedMethod)('setFilterParameters');
            this.deprecated = true;
        }
        const widgetId = this.widgetCollection;
        if (Array.isArray(widgetId) == true) {
            if (BoldBI._hasinstance(document.getElementById(this.containerID), 'embeddedBoldBIWidget_' + widgetId[widgetId.length - 1])) {
                BoldBI._putinstance(document.getElementById(this.containerID), 'embeddedBoldBIWidget_' + widgetId[widgetId.length - 1], filters);
            }
        }
    }
    setFilters(filters) {
        this.deprecated = false;
        this.setFilterParameters(filters);
    }
}
exports.widgetBI = widgetBI;
