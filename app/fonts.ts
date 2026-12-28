import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });

/** For the <html> tag. The website and the admin page each have their own. */
export const fontVariables = `${geistSans.variable} ${geistMono.variable} ${playfair.variable}`;
