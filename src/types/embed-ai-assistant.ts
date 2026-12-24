import { IEmbedAiIcons } from './embed-ai-icons';
import { IEmbedAiSummary } from './embed-ai-summary';
import { IEmbedAiSuggestions } from './embed-ai-suggestions';

export interface IEmbedAiAssistant {
    enabled?: boolean;
    name?: string;
    position?: string;
    hideUsageAnalytics?: boolean;
    hideChatHelp?: boolean;
    hideAiDataUsage?: boolean;
    hideAiChatHelp?: boolean;
    summary?: IEmbedAiSummary;
    hideBetaTag?: boolean;                    
    headerTextColor?: string;
    hideLogo?: boolean;
    hideIcons?: IEmbedAiIcons;
    hideWelcomeNote?: boolean;
    hideDashboardTag?: boolean;
    hideDatasourceTag?: boolean;
    queryDisplayLimit?: Number;
    dashboards?:[];
    dataSources?:[];
    userName?: string;
    aiSummaryIntroMessage?: string;
    welcomeMessage?: string;
    exploreMessage?: string;
    widgetSuggestions?: IEmbedAiSuggestions;
    dashboardSuggestions?: IEmbedAiSuggestions;
    multiModelSelection?: boolean;
    dataSourceFilters?: IEmbedAiFilter[];
    dashboardParameters?: IEmbedAiFilter[];
}

export interface IEmbedAiFilter {
    name: string;
    value: string | number | boolean | Array<string | number | boolean>;
    operator?: string;
}