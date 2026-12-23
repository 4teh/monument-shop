/** The API checks the phone with the same pattern. */
export const PHONE_FIELD = {
  type: 'tel',
  required: true,
  pattern: String.raw`\+?([\s\(\)\-]*[0-9]){9,15}[\s\(\)\-]*`,
  maxLength: 25,
  title: 'Наприклад, +380 50 111 22 33',
  autoComplete: 'tel',
  placeholder: '+380 __ ___ __ __',
};
