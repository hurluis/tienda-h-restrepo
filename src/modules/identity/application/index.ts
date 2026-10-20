/*
 * Contratos de la capa de aplicación que se publican fuera del módulo: casos de uso y DTO.
 * El puerto no se exporta: solo lo conocen los adaptadores y la raíz de composición.
 */
export type * from "./dto";
export { makeFindCurrentAdmin } from "./use-cases/find-current-admin";
export { makeSignIn, type SignInInput } from "./use-cases/sign-in";
export { makeSignOut } from "./use-cases/sign-out";
