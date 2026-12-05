import { Fraunces, Onest } from "next/font/google";

/*
 * Both families were chosen after checking glyph coverage for every Azerbaijani letter (ə Ə ğ Ğ ı İ ş Ş ç Ç ö Ö ü Ü):
 * Manrope lacks "Ə" and Bricolage Grotesque lacks "ə", so they were rejected. next/font downloads the files at
 * build time and serves them from this site — visitors' browsers never contact Google.
 */
export const onest = Onest({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-onest",
});

export const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  axes: ["opsz", "SOFT"],
  style: ["normal", "italic"], // italic is used only for the hero's accented phrase
  variable: "--font-fraunces",
});
