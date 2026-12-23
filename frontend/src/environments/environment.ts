import { HttpInterceptorFn } from '@angular/common/http';

/** Default build: every request goes to the ASP.NET Core API. */
export const environment = {
  demo: false,
  interceptors: [] as HttpInterceptorFn[],
};
