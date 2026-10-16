// Thông tin phiên bản build (được Vite inject qua define)
declare const __BUILD_TIME__: string | undefined;
declare const __BUILD_COMMIT__: string | undefined;

export interface BuildInfo {
  time: string;
  commit: string;
}

export const BUILD_INFO: BuildInfo = {
  time: typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : 'dev-local',
  commit: typeof __BUILD_COMMIT__ !== 'undefined' ? __BUILD_COMMIT__ : 'dev',
};
