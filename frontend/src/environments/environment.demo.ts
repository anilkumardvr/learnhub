import { HttpInterceptorFn } from '@angular/common/http';
import { demoApiInterceptor } from '../app/core/demo-api.interceptor';

/** GitHub Pages build: no server there, so an interceptor answers the API calls. */
export const environment = {
  demo: true,
  interceptors: [demoApiInterceptor] as HttpInterceptorFn[],
};
