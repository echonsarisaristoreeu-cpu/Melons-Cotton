import { useState, useRef, useEffect } from "react";
import type { CSSProperties, ReactNode } from "react";
import { InvoiceActions, InvoiceCustomerForm } from "./InvoicePanel";
import type { InvoiceCustomer, InvoiceLine, InvoicePayload } from "./invoice";

const C = {
  honey: "#CFE8C4",
  melon: "#F6C9A8",
  cream: "#FBF7F0",
  gold: "#C9A96E",
  ink: "#5B4636",
  soft: "#8A7566",
  pink: "#F9DDE0",
  lilac: "#E8DFF5",
  sky: "#DCEBF5",
  butter: "#FBEFC5",
  white: "#FFFFFF",
};
const FONT = '"Nunito","Quicksand","Varela Round",ui-rounded,"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif';

const imgUrl = (filename: string) => import.meta.env.BASE_URL + "images/" + filename;
const IMG_STYLE: CSSProperties = { width: "100%", aspectRatio: "1 / 1", objectFit: "cover", display: "block" };

type Sec = "Food" | "Beauty" | "Health" | "Accessories";
interface Var { id: string; label: string; srp: number; warn?: string; img?: string }
interface Prod {
  id: string;
  sec: Sec;
  name: string;
  note: string;
  img: string;
  optLabel: string;
  japan?: boolean;
  badge?: "Tita's Pick ⭐" | "Best value";
  addon?: boolean;
  vars: Var[];
}
interface BoxTier {
  id: "lite" | "treat" | "queen";
  name: string;
  maxItems: number;
  minItems: number;
  ribbon: string;
  ribbonName: string;
  emoji: string;
  tag: string;
  freeShip: boolean;
  discountPct: number;
  milesMult: number;
  freebies: string;
  curated: string[];
}

const PRODUCTS: Prod[] = [
  // === FOOD (sorted by min SRP) ===
  { id: "yema", sec: "Food", name: "Yema Tower (Single Piece)", note: "Golden sweet milk candy cone (40g)", img: imgUrl("yema_tower.jpg"), optLabel: "Option", badge: "Tita's Pick ⭐", addon: true, vars: [
    { id: "yema-1", label: "1 pc", srp: 5 },
  ] },
  { id: "pepero", sec: "Food", name: "Lotte Pepero", note: "Korean biscuit sticks", img: imgUrl("lotte_pepero.jpg"), optLabel: "Choose flavor", addon: true, vars: [
    { id: "pep-orig", label: "Original 47g", srp: 9, img: imgUrl("variants/pep-orig.jpg") },
    { id: "pep-fill", label: "Choco Filled 50g", srp: 9, img: imgUrl("variants/pep-fill.jpg") },
    { id: "pep-cook", label: "Choco Cookie", srp: 10, img: imgUrl("variants/pep-cook.jpg") },
    { id: "pep-straw", label: "Strawberry", srp: 10, img: imgUrl("variants/pep-straw.jpg") },
    { id: "pep-crun", label: "Crunchy", srp: 10, img: imgUrl("variants/pep-crun.jpg") },
    { id: "pep-alm", label: "Almond 32g", srp: 12, img: imgUrl("variants/pep-alm.jpg") },
  ] },
  { id: "oishi", sec: "Food", name: "Oishi Pillows & Sponge Crunch 80g", note: "Vietnam 80g packs", img: imgUrl("oishi_pillows.jpg"), optLabel: "Choose flavor", badge: "Best value", vars: [
    { id: "oi-choc", label: "Chocolate", srp: 15, img: imgUrl("variants/oi-choc.jpg") },
    { id: "oi-coco", label: "Coconut Milk", srp: 15, img: imgUrl("variants/oi-coco.jpg") },
    { id: "oi-chsp", label: "Chocolate Sponge", srp: 15, img: imgUrl("variants/oi-chsp.jpg") },
    { id: "oi-taro", label: "Taro", srp: 19, img: imgUrl("variants/oi-taro.jpg") },
    { id: "oi-van", label: "Vanilla & Cream", srp: 22 },
    { id: "oi-mat", label: "Matcha Sponge", srp: 22, img: imgUrl("variants/oi-mat.jpg") },
  ] },
  { id: "phmango", sec: "Food", name: "Philippine Brand Dried Mango Chips", note: "100g crispy mango chips", img: imgUrl("ph_mango_chips.jpg"), optLabel: "Option", vars: [
    { id: "phm-1", label: "100g", srp: 15 },
  ] },
  { id: "chahan", sec: "Food", name: "Nagatanien Gomoku Chahan", note: "Fried rice seasoning (3 sachets)", img: imgUrl("nagatanien_chahan.jpg"), optLabel: "Option", japan: true, vars: [
    { id: "chahan-1", label: "3 sachets", srp: 19, warn: "Non-halal (pork extract)" },
  ] },
  { id: "meijibar", sec: "Food", name: "Meiji Chocolate Bar 50g", note: "Smooth Japanese chocolate", img: imgUrl("meiji_bars.jpg"), optLabel: "Choose flavor", japan: true, vars: [
    { id: "mb-milk", label: "Milk", srp: 19, img: imgUrl("variants/mb-milk.jpg") },
    { id: "mb-hi", label: "HiMilk", srp: 19, img: imgUrl("variants/mb-hi.jpg") },
    { id: "mb-blk", label: "Black", srp: 19, img: imgUrl("variants/mb-blk.jpg") },
    { id: "mb-wht", label: "White", srp: 19, img: imgUrl("variants/mb-wht.jpg") },
  ] },
  { id: "nissin", sec: "Food", name: "Nissin Assari Oishii 60g Cup", note: "Japanese instant cup noodles", img: imgUrl("nissin_assari.jpg"), optLabel: "Choose flavor", japan: true, vars: [
    { id: "nis-cur", label: "Curry", srp: 19, warn: "Non-halal (pork extract)", img: imgUrl("variants/nis-cur.jpg") },
    { id: "nis-reg", label: "Regular", srp: 19, warn: "Non-halal (pork extract)", img: imgUrl("variants/nis-reg.jpg") },
    { id: "nis-sea", label: "Seafood", srp: 19, warn: "Non-halal (pork extract)", img: imgUrl("variants/nis-sea.jpg") },
    { id: "nis-ssea", label: "Spicy Seafood", srp: 22, warn: "Non-halal (pork extract)", img: imgUrl("variants/nis-ssea.jpg") },
    { id: "nis-tom", label: "Chili Tomato", srp: 22, warn: "Non-halal (pork extract)", img: imgUrl("variants/nis-tom.jpg") },
  ] },
  { id: "piayaorig", sec: "Food", name: "BongBong's Piaya Original 190g", note: "Iloilo muscovado flatbread", img: imgUrl("piaya_original.jpg"), optLabel: "Option", vars: [
    { id: "po-1", label: "190g pack", srp: 22 },
  ] },
  { id: "meijinut", sec: "Food", name: "Meiji Nut Chocolates", note: "Almond & Macadamia boxes", img: imgUrl("meiji_nut_choco.jpg"), optLabel: "Choose flavor", japan: true, badge: "Tita's Pick ⭐", vars: [
    { id: "mn-alm", label: "Classic Almond 88g", srp: 22, img: imgUrl("variants/mn-alm.jpg") },
    { id: "mn-mac", label: "Macadamia 64g", srp: 22, img: imgUrl("variants/mn-mac.jpg") },
    { id: "mn-mat", label: "Almond Matcha", srp: 29, img: imgUrl("variants/mn-mat.jpg") },
    { id: "mn-cac", label: "Scented Cacao", srp: 29, img: imgUrl("variants/mn-cac.jpg") },
  ] },
  { id: "tuyo", sec: "Food", name: "Tuyo de Capiz 100g", note: "Capiz pasalubong dried fish", img: imgUrl("tuyo_de_capiz.jpg"), optLabel: "Option", vars: [
    { id: "tuyo-1", label: "100g", srp: 22 },
  ] },
  { id: "otap", sec: "Food", name: "BongBong's Special Otap 200g", note: "Flaky puff pastry biscuits", img: imgUrl("otap_special.jpg"), optLabel: "Option", vars: [
    { id: "otap-1", label: "200g pack", srp: 25 },
  ] },
  { id: "fujiya", sec: "Food", name: "Fujiya Milky Candy 100g", note: "Classic creamy milk candy", img: imgUrl("fujiya_milky.jpg"), optLabel: "Option", japan: true, vars: [
    { id: "fuj-1", label: "100g bag", srp: 25 },
  ] },
  { id: "danggit", sec: "Food", name: "Boneless Danggit 100g", note: "Capiz crispy boneless danggit", img: imgUrl("boneless_danggit.jpg"), optLabel: "Option", vars: [
    { id: "dang-1", label: "100g", srp: 29 },
  ] },
  { id: "dilis", sec: "Food", name: "Sweet & Spicy Dilis 250g", note: "Crunchy sweet & spicy anchovies", img: imgUrl("sweet_spicy_dilis.jpg"), optLabel: "Option", vars: [
    { id: "dilis-1", label: "250g", srp: 35 },
  ] },
  { id: "meito", sec: "Food", name: "Meito Japan Chocolates", note: "Assorted Japanese chocolates", img: imgUrl("meito_strawberry.jpg"), optLabel: "Choose flavor", japan: true, vars: [
    { id: "mei-str", label: "Strawberry 129g", srp: 35, img: imgUrl("variants/mei-str.jpg") },
    { id: "mei-alp", label: "Alphabet 123g", srp: 39, img: imgUrl("variants/mei-alp.jpg") },
    { id: "mei-liq", label: "Adult Liquor 96g", srp: 39, warn: "Contains alcohol", img: imgUrl("variants/mei-liq.jpg") },
  ] },
  { id: "kitkat", sec: "Food", name: "KitKat Japan Bag", note: "12 Japanese KitKat flavors", img: imgUrl("kitkat_japan.jpg"), optLabel: "Choose flavor", japan: true, badge: "Tita's Pick ⭐", vars: [
    { id: "kk-mat", label: "Uji Matcha", srp: 35, img: imgUrl("variants/kk-mat.jpg") },
    { id: "kk-ori", label: "Original", srp: 35, img: imgUrl("variants/kk-ori.jpg") },
    { id: "kk-mld", label: "Mildly Sweet", srp: 35, img: imgUrl("variants/kk-mld.jpg") },
    { id: "kk-str", label: "Strawberry", srp: 39, img: imgUrl("variants/kk-str.jpg") },
    { id: "kk-ora", label: "Choco Orange", srp: 39, img: imgUrl("variants/kk-ora.jpg") },
    { id: "kk-gat", label: "Strawberry Gateau", srp: 39, img: imgUrl("variants/kk-gat.jpg") },
    { id: "kk-mys", label: "Mystery Flavor", srp: 39, img: imgUrl("variants/kk-mys.jpg") },
    { id: "kk-ber", label: "Double Berry & Nuts", srp: 39, img: imgUrl("variants/kk-ber.jpg") },
    { id: "kk-stc", label: "Strawberry Choco", srp: 39, img: imgUrl("variants/kk-stc.jpg") },
    { id: "kk-spi", label: "Spider-Man NY Cheesecake", srp: 39, img: imgUrl("variants/kk-spi.jpg") },
    { id: "kk-72", label: "High Cacao 72%", srp: 55, img: imgUrl("variants/kk-72.jpg") },
    { id: "kk-mil", label: "Iron with Milo", srp: 55, img: imgUrl("variants/kk-mil.jpg") },
  ] },
  { id: "piayaube", sec: "Food", name: "BongBong's Ube Piaya 380g", note: "Big 380g ube flatbread pack", img: imgUrl("piaya_ube.jpg"), optLabel: "Option", vars: [
    { id: "pu-1", label: "380g pack", srp: 39 },
  ] },
  { id: "cebumango", sec: "Food", name: "Cebu Brand Dried Mangoes 200g", note: "Sweet Cebu dried mangoes", img: imgUrl("cebu_dried_mangoes.jpg"), optLabel: "Option", vars: [
    { id: "cm-1", label: "200g", srp: 39 },
  ] },
  { id: "sampalok", sec: "Food", name: "Tamarind Sampalok 250g", note: "Sweet or Spicy tamarind candy", img: imgUrl("tamarind_sampalok.jpg"), optLabel: "Choose style", vars: [
    { id: "sam-sw", label: "Sweet 250g", srp: 45 },
    { id: "sam-sp", label: "Spicy 250g", srp: 45 },
  ] },

  // === BEAUTY (sorted by min SRP) ===
  { id: "hikariw", sec: "Beauty", name: "Hikari UltraWhite Sunscreen 50ml", note: "SPF50+++ travel pouch", img: imgUrl("hikari_ultrawhite.jpg"), optLabel: "Option", badge: "Best value", vars: [
    { id: "hikw-1", label: "50ml pouch", srp: 12 },
  ] },
  { id: "ksereneua", sec: "Beauty", name: "KSerene Extra White UA Serum 30g", note: "Underarm brightening cream", img: imgUrl("kserene_ua_serum.jpg"), optLabel: "Option", badge: "Best value", vars: [
    { id: "ksua-1", label: "30g single", srp: 15 },
  ] },
  { id: "hikarit", sec: "Beauty", name: "Hikari Tinted Sunscreen 50ml", note: "Sun Perfect tinted pouch", img: imgUrl("hikari_tinted.jpg"), optLabel: "Option", vars: [
    { id: "hikt-1", label: "50ml pouch", srp: 19 },
  ] },
  { id: "cowsoap", sec: "Beauty", name: "COW Brand Beauty Soap 130g", note: "Blue Box creamy bar (single)", img: imgUrl("cow_beauty_soap.jpg"), optLabel: "Option", japan: true, vars: [
    { id: "cow-1", label: "130g bar", srp: 19 },
  ] },
  { id: "vicebrow", sec: "Beauty", name: "Vice Co. On The Daily Brow Curve", note: "Precision brow pencil", img: imgUrl("vice_brow.jpg"), optLabel: "Choose shade", vars: [
    { id: "vb-ash", label: "Ash Brown", srp: 29, img: imgUrl("variants/vb-ash.jpg") },
    { id: "vb-nat", label: "Natural Brown", srp: 29, img: imgUrl("variants/vb-nat.jpg") },
  ] },
  { id: "cielo", sec: "Beauty", name: "Cielo Clear Jello Blush 4g", note: "Viral pH-adapting blush", img: imgUrl("cielo_jello_blush.jpg"), optLabel: "Option", badge: "Tita's Pick ⭐", vars: [
    { id: "cielo-1", label: "4g", srp: 35 },
  ] },
  { id: "blkbrowblade", sec: "Beauty", name: "blk Daydream Brow Blade", note: "Micro-tip brow pen + brush", img: imgUrl("blk_brow_blade.jpg"), optLabel: "Choose shade", vars: [
    { id: "bbb-tau", label: "Taupe", srp: 35 },
    { id: "bbb-nat", label: "Natural Brown", srp: 35 },
  ] },
  { id: "blklip", sec: "Beauty", name: "blk Pillow Matte Lipstick", note: "Soft-blur matte lipstick", img: imgUrl("blk_pillow_matte.jpg"), optLabel: "Choose shade", vars: [
    { id: "bl-nut", label: "Nutmeg", srp: 35, img: imgUrl("variants/bl-nut.jpg") },
    { id: "bl-gin", label: "Ginger", srp: 35, img: imgUrl("variants/bl-gin.jpg") },
    { id: "bl-jel", label: "Jelly", srp: 35, img: imgUrl("variants/bl-jel.jpg") },
    { id: "bl-cha", label: "Chai", srp: 45, img: imgUrl("variants/bl-cha.jpg") },
    { id: "bl-ros", label: "Rosé", srp: 45, img: imgUrl("variants/bl-ros.jpg") },
    { id: "bl-pap", label: "Paprika", srp: 45, img: imgUrl("variants/bl-pap.jpg") },
    { id: "bl-fud", label: "Fudge", srp: 45, img: imgUrl("variants/bl-fud.jpg") },
  ] },
  { id: "blkbrowbond", sec: "Beauty", name: "blk Universal Brow Bond", note: "Long-wear brow gel", img: imgUrl("blk_brow_bond.jpg"), optLabel: "Choose shade", vars: [
    { id: "bbo-clr", label: "Clear", srp: 39 },
    { id: "bbo-tau", label: "Taupe", srp: 45 },
    { id: "bbo-nat", label: "Natural Brown", srp: 45 },
  ] },
  { id: "kilibum", sec: "Beauty", name: "KSerene Kilibum Soap (3 bars)", note: "Pack of 3 bars (210g)", img: imgUrl("kserene_kilibum_soap.jpg"), optLabel: "Option", vars: [
    { id: "kili-1", label: "Pack of 3 (210g)", srp: 45 },
  ] },
  { id: "blkblush", sec: "Beauty", name: "blk Creamy All-Over Paint", note: "12 flattering shades", img: imgUrl("blk_blush.jpg"), optLabel: "Choose shade", badge: "Tita's Pick ⭐", vars: [
    { id: "baop-rosy", label: "Rosy Flush", srp: 45 },
    { id: "baop-cher", label: "Cherry Heat", srp: 45, img: imgUrl("variants/baop-cher.jpg") },
    { id: "baop-berr", label: "Berry Pop", srp: 45, img: imgUrl("variants/baop-berr.jpg") },
    { id: "baop-ccru", label: "Cherry Crush", srp: 45 },
    { id: "baop-nude", label: "Tropical Nude", srp: 45, img: imgUrl("variants/baop-nude.jpg") },
    { id: "baop-melo", label: "Wonder Melon", srp: 45 },
    { id: "baop-coco", label: "Coco Crush", srp: 45, img: imgUrl("variants/baop-coco.jpg") },
    { id: "baop-coas", label: "Coast", srp: 45, img: imgUrl("variants/baop-coas.jpg") },
    { id: "baop-summ", label: "Summer Haze", srp: 45, img: imgUrl("variants/baop-summ.jpg") },
    { id: "baop-peac", label: "Peach Glow", srp: 45 },
    { id: "baop-pink", label: "Pink Cloud", srp: 45, img: imgUrl("variants/baop-pink.jpg") },
    { id: "baop-dais", label: "Daisies", srp: 45 },
  ] },
  { id: "blkmousse", sec: "Beauty", name: "blk Travel Mousse Color Whip", note: "Airy mousse compact (4 shades)", img: imgUrl("blk_mousse.jpg"), optLabel: "Choose shade", vars: [
    { id: "bm-1", label: "Shade 1 (Berry)", srp: 45 },
    { id: "bm-2", label: "Shade 2 (Rose)", srp: 45 },
    { id: "bm-3", label: "Shade 3 (Coral)", srp: 45 },
    { id: "bm-4", label: "Shade 4 (Pink)", srp: 45 },
  ] },
  { id: "blkeye", sec: "Beauty", name: "blk Daydream Eye Palette", note: "Curated 4-pan quad", img: imgUrl("blk_eye_palette.jpg"), optLabel: "Choose palette", vars: [
    { id: "be-pink", label: "Pink Tulle", srp: 49 },
    { id: "be-nude", label: "Nude", srp: 49 },
  ] },
  { id: "vicepow", sec: "Beauty", name: "Vice Co. 4D Sheer Fix Powder", note: "Baked complexion powder (5 shades)", img: imgUrl("vice_powder.jpg"), optLabel: "Choose shade", vars: [
    { id: "vp-lc", label: "Light Cool", srp: 49, img: imgUrl("variants/vp-lc.jpg") },
    { id: "vp-ln", label: "Light Neutral", srp: 49, img: imgUrl("variants/vp-ln.jpg") },
    { id: "vp-lmw", label: "Light Medium Warm", srp: 49, img: imgUrl("variants/vp-lmw.jpg") },
    { id: "vp-lmc", label: "Light Medium Cool", srp: 49, img: imgUrl("variants/vp-lmc.jpg") },
    { id: "vp-mw", label: "Medium Warm", srp: 49, img: imgUrl("variants/vp-mw.jpg") },
  ] },
  { id: "blkprimer", sec: "Beauty", name: "blk Universal Matte Grip Primer", note: "Pore-blurring makeup grip", img: imgUrl("blk_primer.jpg"), optLabel: "Option", vars: [
    { id: "bp-1", label: "Primer", srp: 65 },
  ] },

  // === HEALTH (sorted by min SRP) ===
  { id: "katlip", sec: "Health", name: "Katinko Minty Lip Balm", note: "Cooling Pinoy lip care", img: imgUrl("katinko_lipbalm.jpg"), optLabel: "Choose option", badge: "Tita's Pick ⭐", vars: [
    { id: "kl-men", label: "Minty 3g (Blue)", srp: 19, img: imgUrl("variants/kl-men.jpg") },
    { id: "kl-pch", label: "Minty Peach 3g", srp: 22, img: imgUrl("variants/kl-pch.jpg") },
    { id: "kl-str", label: "Tinted Strawberry 3g", srp: 22, img: imgUrl("variants/kl-str.jpg") },
    { id: "kl-tri", label: "Trio Set", srp: 59, img: imgUrl("variants/kl-tri.jpg") },
  ] },
  { id: "vicks", sec: "Health", name: "Vicks Japan Throat Candy 70g", note: "Soothing Japanese throat drops", img: imgUrl("vicks_japan.jpg"), optLabel: "Choose flavor", japan: true, vars: [
    { id: "vk-grp", label: "Mix Grapes", srp: 35, img: imgUrl("variants/vk-grp.jpg") },
    { id: "vk-cit", label: "Mix Citrus", srp: 35, img: imgUrl("variants/vk-cit.jpg") },
    { id: "vk-uns", label: "Unsweetened", srp: 35, img: imgUrl("variants/vk-uns.jpg") },
  ] },
  { id: "itoen", sec: "Health", name: "Ito En Oi Ocha Matcha Green Tea", note: "20 teabags, Japanese green tea", img: imgUrl("ito_en_oi_ocha.jpg"), optLabel: "Option", japan: true, vars: [
    { id: "ito-1", label: "20 teabags", srp: 35 },
  ] },
  { id: "katcharm", sec: "Health", name: "Katinko Charm Pouch", note: "Cute bag charm + Katinko essentials", img: imgUrl("katinko_charm_pouch.jpg"), optLabel: "Choose scent", badge: "Tita's Pick ⭐", vars: [
    { id: "kc-ori", label: "Original", srp: 45, img: imgUrl("variants/kc-ori.jpg") },
    { id: "kc-lav", label: "Lavender", srp: 45, img: imgUrl("variants/kc-lav.jpg") },
    { id: "kc-pep", label: "Peppermint", srp: 45, img: imgUrl("variants/kc-pep.jpg") },
  ] },
  { id: "paragis", sec: "Health", name: "Chef Ayb's Paragis Tea", note: "Pinoy herbal wellness tea", img: imgUrl("chef_aybs_paragis.jpg"), optLabel: "Choose pack", vars: [
    { id: "par-mg", label: "Moringa & Guyabano (20 sachets)", srp: 65, img: imgUrl("variants/par-mg.jpg") },
    { id: "par-3x", label: "Triple Paragis (30 sachets)", srp: 109, img: imgUrl("variants/par-3x.jpg") },
  ] },

  // === ACCESSORIES (sorted by min SRP) ===
  { id: "chicha", sec: "Accessories", name: "Witty Memes Chicha Keychain", note: "Funny Pinoy meme charm (Design #1–#14)", img: imgUrl("witty_memes_keychain.jpg"), optLabel: "Choose design", badge: "Best value", addon: true, vars: [
    { id: "ch-1", label: "Pota-to", srp: 7, img: imgUrl("variants/ch-1.jpg") },
    { id: "ch-2", label: "Sweet Yarn? Sanaol", srp: 7, img: imgUrl("variants/ch-2.jpg") },
    { id: "ch-3", label: "Chicka ni Mang Juan", srp: 7, img: imgUrl("variants/ch-3.jpg") },
    { id: "ch-4", label: "ToMee Not To You", srp: 7, img: imgUrl("variants/ch-4.jpg") },
    { id: "ch-5", label: "Bova", srp: 7, img: imgUrl("variants/ch-5.jpg") },
    { id: "ch-6", label: "Chariz-It", srp: 7, img: imgUrl("variants/ch-6.jpg") },
    { id: "ch-7", label: "Paltos (Kalyo)", srp: 7, img: imgUrl("variants/ch-7.jpg") },
    { id: "ch-8", label: "Clever Chicks", srp: 7, img: imgUrl("variants/ch-8.jpg") },
    { id: "ch-9", label: "Moody", srp: 7, img: imgUrl("variants/ch-9.jpg") },
    { id: "ch-10", label: "PweeDee Peeru Deepindee", srp: 7, img: imgUrl("variants/ch-10.jpg") },
    { id: "ch-11", label: "Mr. Chicks", srp: 7, img: imgUrl("variants/ch-11.jpg") },
    { id: "ch-12", label: "Okekalang Delulu", srp: 7, img: imgUrl("variants/ch-12.jpg") },
    { id: "ch-13", label: "Crispy Patayka", srp: 7, img: imgUrl("variants/ch-13.jpg") },
    { id: "ch-14", label: "Li-Chee", srp: 7, img: imgUrl("variants/ch-14.jpg") },
  ] },
  { id: "omamori", sec: "Accessories", name: "Japanese-Style Omamori Lucky Charm", note: "New Year good luck amulet", img: imgUrl("omamori_charm.jpg"), optLabel: "Choose design", badge: "Best value", addon: true, vars: [
    { id: "oma-1", label: "Lucky Red", srp: 10, img: imgUrl("variants/oma-1.jpg") },
    { id: "oma-2", label: "Sakura Pink", srp: 10, img: imgUrl("variants/oma-2.jpg") },
    { id: "oma-3", label: "Fortune Blue", srp: 10, img: imgUrl("variants/oma-3.jpg") },
    { id: "oma-4", label: "Gold Cat", srp: 10, img: imgUrl("variants/oma-4.jpg") },
  ] },
  { id: "minisnack", sec: "Accessories", name: "Mini Pinoy Snacks & Noodles Keychains", note: "28 designs · 10 AED each or 3 for 25 AED", img: imgUrl("mini_snack_keychains.jpg"), optLabel: "Choose design", badge: "Best value", addon: true, vars: [
    { id: "ms-d01", label: "Cheese Ring", srp: 10, img: imgUrl("variants/ms-d01.jpg") },
    { id: "ms-d02", label: "Chippy", srp: 10, img: imgUrl("variants/ms-d02.jpg") },
    { id: "ms-d03", label: "Pillows", srp: 10, img: imgUrl("variants/ms-d03.jpg") },
    { id: "ms-d04", label: "Clover Chips", srp: 10, img: imgUrl("variants/ms-d04.jpg") },
    { id: "ms-d05", label: "Lucky Me Pancit Canton", srp: 10, img: imgUrl("variants/ms-d05.jpg") },
    { id: "ms-d06", label: "Oishi Prawn Crackers", srp: 10, img: imgUrl("variants/ms-d06.jpg") },
    { id: "ms-d07", label: "Lucky Me Pancit Canton (alt photo)", srp: 10, img: imgUrl("variants/ms-d07.jpg") },
    { id: "ms-d08", label: "Vcut", srp: 10, img: imgUrl("variants/ms-d08.jpg") },
    { id: "ms-d09", label: "Clover", srp: 10, img: imgUrl("variants/ms-d09.jpg") },
    { id: "ms-d10", label: "Cheezy Green", srp: 10, img: imgUrl("variants/ms-d10.jpg") },
    { id: "ms-d11", label: "Cheezy Blue", srp: 10, img: imgUrl("variants/ms-d11.jpg") },
    { id: "ms-d12", label: "Snack Packet", srp: 10, img: imgUrl("variants/ms-d12.jpg") },
    { id: "ms-d13", label: "Vcut Green", srp: 10, img: imgUrl("variants/ms-d13.jpg") },
    { id: "ms-d14", label: "Oishi Prawn Crackers (alt)", srp: 10, img: imgUrl("variants/ms-d14.jpg") },
    { id: "ms-d15", label: "Piattos", srp: 10, img: imgUrl("variants/ms-d15.jpg") },
    { id: "ms-d16", label: "LaCh", srp: 10, img: imgUrl("variants/ms-d16.jpg") },
    { id: "ms-d17", label: "Pancit Canton", srp: 10, img: imgUrl("variants/ms-d17.jpg") },
    { id: "ms-d18", label: "Pancit Canton Yellow", srp: 10, img: imgUrl("variants/ms-d18.jpg") },
    { id: "ms-d19", label: "Lucky Me Noodles", srp: 10, img: imgUrl("variants/ms-d19.jpg") },
    { id: "ms-d20", label: "Bulalo Noodles", srp: 10, img: imgUrl("variants/ms-d20.jpg") },
    { id: "ms-d21", label: "Spicy Noodles Black", srp: 10, img: imgUrl("variants/ms-d21.jpg") },
    { id: "ms-d22", label: "Chiz Curls", srp: 10, img: imgUrl("variants/ms-d22.jpg") },
    { id: "ms-d23", label: "Ri-Che", srp: 10, img: imgUrl("variants/ms-d23.jpg") },
    { id: "ms-d24", label: "Vcut Purple", srp: 10, img: imgUrl("variants/ms-d24.jpg") },
    { id: "ms-d25", label: "Vcut Orange", srp: 10, img: imgUrl("variants/ms-d25.jpg") },
    { id: "ms-d26", label: "Pancit Canton Yellow Pack", srp: 10, img: imgUrl("variants/ms-d26.jpg") },
    { id: "ms-d27", label: "Buldak Style Noodles", srp: 10, img: imgUrl("variants/ms-d27.jpg") },
    { id: "ms-d28", label: "Crackers Red Pack", srp: 10, img: imgUrl("variants/ms-d28.jpg") },
    { id: "ms-d29", label: "Mr. Chips", srp: 10, img: imgUrl("variants/ms-d29.jpg") },
    { id: "ms-d30", label: "Cheez-It", srp: 10, img: imgUrl("variants/ms-d30.jpg") },
    { id: "ms-3", label: "Bundle of 3 Designs", srp: 25, img: imgUrl("variants/ms-3.jpg") },
  ] },
  { id: "aquaflaskk", sec: "Accessories", name: "AquaFlask Cuties Keychain", note: "11 pastel colors", img: imgUrl("aquaflask_keychain.jpg"), optLabel: "Choose color", vars: [
    { id: "afk-sea", label: "Sea Salt", srp: 49, img: imgUrl("variants/afk-sea.jpg") },
    { id: "afk-sor", label: "Sorbet Pink", srp: 49, img: imgUrl("variants/afk-sor.jpg") },
    { id: "afk-esp", label: "Espresso", srp: 49, img: imgUrl("variants/afk-esp.jpg") },
    { id: "afk-mag", label: "Magenta", srp: 49, img: imgUrl("variants/afk-mag.jpg") },
    { id: "afk-snd", label: "Sand", srp: 49, img: imgUrl("variants/afk-snd.jpg") },
    { id: "afk-pnk", label: "Blush", srp: 49, img: imgUrl("variants/afk-pnk.jpg") },
    { id: "afk-pbl", label: "Pacific Blue", srp: 49, img: imgUrl("variants/afk-pbl.jpg") },
    { id: "afk-aqua", label: "Aquamarine", srp: 49, img: imgUrl("variants/afk-aqua.jpg") },
    { id: "afk-per", label: "Periwinkle", srp: 49, img: imgUrl("variants/afk-per.jpg") },
    { id: "afk-ame", label: "Amethyst", srp: 49, img: imgUrl("variants/afk-ame.jpg") },
    { id: "afk-bal", label: "Ballet Pink", srp: 49, img: imgUrl("variants/afk-bal.jpg") },
  ] },
  { id: "toteclassic", sec: "Accessories", name: "Trader Joe's Canvas Tote (Classic)", note: "Viral tita tote bag", img: imgUrl("trader_joes_classic.jpg"), optLabel: "Choose size & color", badge: "Tita's Pick ⭐", vars: [
    { id: "tjc-mb",  label: "Mini 34cm – Blue",         srp: 55, img: imgUrl("variants/tjc-mb.jpg") },
    { id: "tjc-mg",  label: "Mini 34cm – Green",        srp: 55, img: imgUrl("variants/tjc-mg.jpg") },
    { id: "tjc-mr",  label: "Mini 34cm – Red",          srp: 55, img: imgUrl("variants/tjc-mr.jpg") },
    { id: "tjc-mbp", label: "Mini 34cm – Black Purple", srp: 55, img: imgUrl("variants/tjc-mbp.jpg") },
    { id: "tjc-mdp", label: "Mini 34cm – Deep Purple",  srp: 55, img: imgUrl("variants/tjc-mlp.jpg") },
    { id: "tjc-lb",  label: "Large 51cm – Blue",        srp: 75, img: imgUrl("variants/tjc-mb.jpg") },
    { id: "tjc-lg",  label: "Large 51cm – Green",       srp: 75, img: imgUrl("variants/tjc-mg.jpg") },
    { id: "tjc-mlp", label: "Large 51cm – Purple",      srp: 75, img: imgUrl("variants/tjc-mlp.jpg") },
  ] },
  { id: "totestripe", sec: "Accessories", name: "Trader Joe's Canvas Tote (Pastel Stripe)", note: "Soft pastel stripe edition", img: imgUrl("trader_joes_stripe.jpg"), optLabel: "Choose size & color", badge: "Tita's Pick ⭐", vars: [
    { id: "tjs-33k", label: "33cm – Khaki", srp: 59, img: imgUrl("variants/tjs-33k.jpg") },
    { id: "tjs-33p", label: "33cm – Pink", srp: 59, img: imgUrl("variants/tjs-33p.jpg") },
    { id: "tjs-33u", label: "33cm – Purple", srp: 59, img: imgUrl("variants/tjs-33u.jpg") },
    { id: "tjs-33g", label: "33cm – Green", srp: 59, img: imgUrl("variants/tjs-33g.jpg") },
    { id: "tjs-51k", label: "51cm – Khaki", srp: 79, img: imgUrl("variants/tjs-51k.jpg") },
    { id: "tjs-51u", label: "51cm – Purple", srp: 79, img: imgUrl("variants/tjs-51u.jpg") },
    { id: "tjs-51p", label: "51cm – Pink", srp: 79, img: imgUrl("variants/tjs-51p.jpg") },
    { id: "tjs-51b", label: "51cm – Blue", srp: 79, img: imgUrl("variants/tjs-51b.jpg") },
    { id: "tjs-51g", label: "51cm – Green", srp: 79, img: imgUrl("variants/tjs-51g.jpg") },
  ] },
  { id: "tumbler", sec: "Accessories", name: "AquaFlask FlipSip Colorwave Tumbler", note: "Insulated stainless tumbler", img: imgUrl("aquaflask_tumbler.jpg"), optLabel: "Choose size & color", vars: [
    { id: "tum-18", label: "18oz Butter Truffle", srp: 109, img: imgUrl("variants/tum-18.jpg") },
    { id: "tum-14", label: "14oz Butter Truffle", srp: 109, img: imgUrl("variants/tum-14.jpg") },
    { id: "tum-22-bloom", label: "22oz Bloom", srp: 119, img: imgUrl("variants/tum-22-bloom.jpg") },
    { id: "tum-22-gleam", label: "22oz Gleam", srp: 119, img: imgUrl("variants/tum-22-gleam.jpg") },
    { id: "tum-22-a", label: "22oz Grey", srp: 119, img: imgUrl("variants/tum-22-a.jpg") },
    { id: "tum-22-b", label: "22oz Navy / Light Blue", srp: 119, img: imgUrl("variants/tum-22-b.jpg") },
    { id: "tum-22-c", label: "22oz Green / Red", srp: 119, img: imgUrl("variants/tum-22-c.jpg") },
    { id: "tum-40p-bloom", label: "40oz Premium Bloom", srp: 149, img: imgUrl("variants/tum-40p-bloom.jpg") },
    { id: "tum-40p-gleam", label: "40oz Premium Gleam", srp: 149, img: imgUrl("variants/tum-40p-gleam.jpg") },
    { id: "tum-40p-glow", label: "40oz Premium Glow Up", srp: 149, img: imgUrl("variants/tum-40p-glow.jpg") },
    { id: "tum-40-01", label: "40oz Pink / Purple", srp: 139, img: imgUrl("variants/tum-40-01.jpg") },
    { id: "tum-40-02", label: "40oz Black / Mauve", srp: 139, img: imgUrl("variants/tum-40-02.jpg") },
    { id: "tum-40-03", label: "40oz Cyan / Aqua", srp: 139, img: imgUrl("variants/tum-40-03.jpg") },
    { id: "tum-40-04", label: "40oz Blue / Maroon", srp: 139, img: imgUrl("variants/tum-40-04.jpg") },
    { id: "tum-40-05", label: "40oz Blue / Black", srp: 139, img: imgUrl("variants/tum-40-05.jpg") },
    { id: "tum-40-06", label: "40oz Purple / Magenta", srp: 139, img: imgUrl("variants/tum-40-06.jpg") },
    { id: "tum-40-07", label: "40oz White / Brown", srp: 139, img: imgUrl("variants/tum-40-07.jpg") },
    { id: "tum-40-08", label: "40oz Black / Red", srp: 139, img: imgUrl("variants/tum-40-08.jpg") },
    { id: "tum-40-09", label: "40oz Cream / Black", srp: 139, img: imgUrl("variants/tum-40-09.jpg") },
    { id: "tum-40-10", label: "40oz Silver / Grey", srp: 139, img: imgUrl("variants/tum-40-10.jpg") },
  ] },
];

const VMAP: Record<string, { p: Prod; v: Var }> = {};
PRODUCTS.forEach((p) => p.vars.forEach((v) => { VMAP[v.id] = { p, v }; }));

const BOX_TIERS: BoxTier[] = [
  {
    id: "lite",
    name: "Lite Box",
    minItems: 3,
    maxItems: 3,
    ribbon: C.melon,
    ribbonName: "Peach ribbon",
    emoji: "🍑",
    tag: "Pick any 3 items",
    freeShip: false,
    discountPct: 0,
    milesMult: 2,
    freebies: "💌 Thank-you card + ⭐ cute sticker",
    curated: ["kc-ori", "kk-str", "kl-men"],
  },
  {
    id: "treat",
    name: "Tita Treat Box",
    minItems: 5,
    maxItems: 5,
    ribbon: C.honey,
    ribbonName: "Honeydew ribbon",
    emoji: "🍈",
    tag: "Pick any 5 items · FREE delivery",
    freeShip: true,
    discountPct: 0,
    milesMult: 2,
    freebies: "💌 Card + ⭐ sticker + 🎀 Large Scrunchie or 🖊️ Cartoon Gel Pen",
    curated: ["tjs-33p", "cielo-1", "kc-lav", "kk-mat", "phm-1"],
  },
  {
    id: "queen",
    name: "Queen Box",
    minItems: 6,
    maxItems: 10,
    ribbon: C.gold,
    ribbonName: "Gold ribbon",
    emoji: "👑",
    tag: "Up to 10 items · 5% OFF + FREE delivery",
    freeShip: true,
    discountPct: 5,
    milesMult: 2,
    freebies: "💌 Card + ⭐ sticker + 🖊️ Gel Pen + 🎀 Scrunchie + 🪙 2027 Lucky Coin",
    curated: ["tjs-33p", "baop-rosy", "cielo-1", "kc-ori", "kk-str", "mn-alm", "hikw-1", "vk-grp", "kl-men", "oi-choc"],
  },
];

const SEASONS = [
  { id: "newyear", name: "New Year Drop", sub: "2027 · Open now", emoji: "🎆", live: true },
  { id: "ramadan", name: "Ramadan & Eid", sub: "Coming soon", emoji: "🌙", live: false },
  { id: "summer", name: "Summer Survival", sub: "Coming soon", emoji: "🌞", live: false },
  { id: "school", name: "Back-to-School Reset", sub: "Coming soon", emoji: "🎒", live: false },
];

const FAQS = [
  { q: "How does payment work?", a: "Full payment is required before the customer cut-off (Sun, Dec 27, 2026) via Bank Transfer, Ziina, or GCash. No deposits and no COD — we send payment details on WhatsApp once you confirm your list." },
  { q: "What are the New Year Drop 2027 dates?", a: "Customer cut-off: Sun, Dec 27, 2026. Supplier/cargo cut-off: Wed, Dec 30, 2026. Arrival in Dubai: Sun, Jan 3 – Mon, Jan 4, 2027. UAE Delivery: Tue, Jan 5 – Wed, Jan 6, 2027." },
  { q: "What are the delivery fees and options?", a: "Delivery only across the UAE (no meet-ups or pickup). Delivery is 20 AED for orders under 200 AED, and FREE for orders 200+ AED or any Tita Treat (5-item) or Queen (up to 10-item) box." },
  { q: "What does pre-order mean?", a: "We only buy what has been paid for before cut-off, sourced fresh from the Philippines (including authentic Japan-sourced treats & beauty). No dusty warehouse stock!" },
  { q: "Can I cancel or get a refund?", a: "Orders cannot be cancelled after cut-off (Sun, Dec 27) because your items are purchased immediately. If any item sells out with our supplier, you choose an instant refund for that item or a swap." },
  { q: "How do Budol Boxes work?", a: "Every main item counts as 1! Pick 3 items for a Lite Box (card & sticker), 5 items for a Tita Treat Box (FREE delivery + scrunchie or gel pen), or up to 10 items for a Queen Box (FREE delivery + 5% OFF + ALL freebies + 2x Budol Miles). After filling your box, you can add Little Extras (Yema, Pepero, keychains, omamori) — those treats and trinkets do not use up box slots." },
  { q: "How do Budol Miles work?", a: "Members Only (free sign-up!). Earn 1 mile per 10 AED on orders of 50+ AED, and 2x miles on Budol Boxes. Redeem from 50 miles = 10 AED off (1 redemption per order). Miles expire after 2 seasons and then reset." },
];

const FREE_AT = 200;
const DELIVERY = 20;
const WA_NUMBER = "971564920575";

const CSS =
  "@keyframes mcPop{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.2);opacity:1}100%{transform:scale(1)}}" +
  "@keyframes mcFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}" +
  "@keyframes mcTwinkle{0%,100%{opacity:.2;transform:scale(.7)}50%{opacity:1;transform:scale(1.2)}}" +
  "@keyframes mcWiggle{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}" +
  ".mc-btn{transition:transform .12s ease;cursor:pointer}.mc-btn:hover{transform:translateY(-2px)}.mc-btn:active{transform:scale(.96)}" +
  ".mc-card{transition:transform .15s ease,box-shadow .15s ease}.mc-card:hover{transform:translateY(-2px)}";

function Melon(props: { size: number; animate?: boolean }) {
  const s = props.size;
  const animate = props.animate !== false;
  return (
    <div style={{ position: "relative", width: s, height: s, flexShrink: 0, animation: animate ? "mcFloat 3s ease-in-out infinite" : "none" }}>
      <div style={{ position: "absolute", left: s * 0.42, top: -s * 0.12, width: s * 0.3, height: s * 0.18, background: "#8CC47F", borderRadius: "100% 0 100% 0", transform: "rotate(-20deg)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #E6F4DE, " + C.honey + " 60%, #B5D9A8)", border: "3px solid #A8D09A", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: "30%", top: 0, bottom: 0, width: 2, background: "rgba(140,196,127,.45)" }} />
        <div style={{ position: "absolute", left: "68%", top: 0, bottom: 0, width: 2, background: "rgba(140,196,127,.45)" }} />
      </div>
      <div style={{ position: "absolute", left: s * 0.24, top: s * 0.4, width: s * 0.1, height: s * 0.13, background: C.ink, borderRadius: "50%" }} />
      <div style={{ position: "absolute", right: s * 0.24, top: s * 0.4, width: s * 0.1, height: s * 0.13, background: C.ink, borderRadius: "50%" }} />
      <div style={{ position: "absolute", left: s * 0.12, top: s * 0.55, width: s * 0.16, height: s * 0.1, background: C.melon, borderRadius: "50%", opacity: 0.9 }} />
      <div style={{ position: "absolute", right: s * 0.12, top: s * 0.55, width: s * 0.16, height: s * 0.1, background: C.melon, borderRadius: "50%", opacity: 0.9 }} />
      <div style={{ position: "absolute", left: s * 0.4, top: s * 0.56, width: s * 0.2, height: s * 0.12, borderBottom: "3px solid " + C.ink, borderRadius: "0 0 50% 50%" }} />
      <div style={{ position: "absolute", right: -s * 0.08, bottom: s * 0.02, fontSize: s * 0.3, animation: animate ? "mcWiggle 2s ease-in-out infinite" : "none" }}>🎀</div>
    </div>
  );
}

function Pill(props: { bg: string; children: ReactNode; style?: CSSProperties }) {
  return <span style={{ display: "inline-block", background: props.bg, color: C.ink, fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 999, ...props.style }}>{props.children}</span>;
}

export default function App() {
  const [tab, setTab] = useState<"boxes" | "shop" | "miles" | "faq">("boxes");
  const [secFilter, setSecFilter] = useState<"All" | Sec>("All");
  const [shopAddonsOnly, setShopAddonsOnly] = useState(false);
  const [boxStep, setBoxStep] = useState<1 | 2 | 3 | 4>(1);
  const [tierId, setTierId] = useState<"lite" | "treat" | "queen">("treat");
  const [boxItems, setBoxItems] = useState<string[]>([]);
  const [singles, setSingles] = useState<Record<string, number>>({});
  const [chosenVar, setChosenVar] = useState<Record<string, string>>({});
  const [member, setMember] = useState(true);
  const [redeemMiles, setRedeemMiles] = useState(false);
  const [memberBalance] = useState(60); // sample member balance for 50-mile redemption demo
  const [daysToReset] = useState(() => Math.max(0, Math.ceil((new Date("2027-06-01T00:00:00+04:00").getTime() - Date.now()) / 86400000)));
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [openSelect, setOpenSelect] = useState<string | null>(null);
  const [say, setSay] = useState("Hi bes! Welcome to New Year Drop 2027 🎆");
  const [invoiceCustomer, setInvoiceCustomer] = useState<InvoiceCustomer>({ name: "", phone: "", emirate: "", address: "" });
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openSelect) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenSelect(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openSelect]);

  const tier = BOX_TIERS.find((t) => t.id === tierId) || BOX_TIERS[1];

  // Box math
  const boxRawTotal = boxItems.reduce((acc, vid) => acc + (VMAP[vid] ? VMAP[vid].v.srp : 0), 0);
  const boxQualified = boxItems.length >= tier.minItems;
  const boxDiscount = boxQualified && tier.discountPct > 0 ? Math.round((boxRawTotal * tier.discountPct) / 100) : 0;
  const boxNet = boxRawTotal - boxDiscount;

  // Singles math
  const singleKeys = Object.keys(singles).filter((k) => singles[k] > 0 && VMAP[k]);
  const addonKeys = singleKeys.filter((k) => VMAP[k].p.addon);
  const shopSingleKeys = singleKeys.filter((k) => !VMAP[k].p.addon);
  const addonsTotal = addonKeys.reduce((acc, k) => acc + singles[k] * VMAP[k].v.srp, 0);
  const addonsCount = addonKeys.reduce((acc, k) => acc + singles[k], 0);
  const shopSinglesTotal = shopSingleKeys.reduce((acc, k) => acc + singles[k] * VMAP[k].v.srp, 0);
  const shopSinglesCount = shopSingleKeys.reduce((acc, k) => acc + singles[k], 0);
  const singlesTotal = addonsTotal + shopSinglesTotal;
  const singlesCount = addonsCount + shopSinglesCount;

  const subtotal = boxNet + singlesTotal;
  const milesOff = member && redeemMiles && memberBalance >= 50 && subtotal >= 10 ? 10 : 0;
  const afterMiles = Math.max(0, subtotal - milesOff);

  const freeShipByBox = boxQualified && tier.freeShip;
  const freeShip = afterMiles === 0 ? true : freeShipByBox || afterMiles >= FREE_AT;
  const delivery = afterMiles === 0 ? 0 : freeShip ? 0 : DELIVERY;
  const grandTotal = afterMiles + delivery;

  // Budol Miles: 1 mile per 10 AED on orders of 50+ AED; 2x on boxes
  const boxMiles = member && afterMiles >= 50 && boxNet > 0 ? Math.floor(boxNet / 10) * tier.milesMult : 0;
  const singleMiles = member && afterMiles >= 50 && singlesTotal > 0 ? Math.floor(singlesTotal / 10) : 0;
  const earnedMiles = boxMiles + singleMiles;

  function scrollToTop() {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBoxStep(step: 1 | 2 | 3 | 4) {
    setBoxStep(step);
    setOpenSelect(null);
    scrollToTop();
  }

  function startBox(t: BoxTier) {
    setTierId(t.id);
    setBoxItems((prev) => prev.filter((vid) => VMAP[vid] && !VMAP[vid].p.addon).slice(0, t.maxItems));
    setSay("Building your " + t.name + " " + t.emoji + " — pick " + t.minItems + (t.maxItems > t.minItems ? "–" + t.maxItems : "") + " main items!");
    goBoxStep(2);
  }

  function addBoxItem(vid: string) {
    const info = VMAP[vid];
    if (info?.p.addon) {
      setSay("Little Extras don't fill box slots — add them on the next step ✿");
      return;
    }
    if (boxItems.length >= tier.maxItems) {
      setSay("Your " + tier.name + " is full (" + tier.maxItems + " items)! Switch to a bigger box or remove one ✿");
      return;
    }
    setBoxItems([...boxItems, vid]);
    if (info) setSay("✓ Added " + info.p.name + " (" + info.v.srp + " AED) to your " + tier.name + "!");
  }

  function removeBoxItem(idx: number) {
    const next = boxItems.slice();
    next.splice(idx, 1);
    setBoxItems(next);
  }

  function fillCurated(t: BoxTier) {
    setTierId(t.id);
    setBoxItems(t.curated.filter((vid) => VMAP[vid] && !VMAP[vid].p.addon).slice(0, t.maxItems));
    setSay("✨ Tita's Curated " + t.name + " filled! Swap any item you like.");
  }

  function updateSingle(vid: string, delta: number) {
    const q = Math.max(0, Math.min(10, (singles[vid] || 0) + delta));
    setSingles({ ...singles, [vid]: q });
    const info = VMAP[vid];
    if (info && delta > 0) setSay("✓ Added " + info.p.name + " (" + info.v.label + ") to your cart!");
  }

  // WhatsApp pre-filled order message
  const waLines: string[] = [
    "Hi Melons & Cotton! 🍈 I'd like to pre-order for the New Year Drop 2027 (Cut-off: Sun, Dec 27):",
  ];
  if (boxItems.length > 0) {
    waLines.push("");
    waLines.push("📦 " + tier.name + " (" + boxItems.length + " items):");
    boxItems.forEach((vid, i) => {
      const info = VMAP[vid];
      if (info) waLines.push("  " + (i + 1) + ". " + info.p.name + " - " + info.v.label + " (" + info.v.srp + " AED)");
    });
    if (boxDiscount > 0) waLines.push("  Queen 5% Off: -" + boxDiscount + " AED");
    if (boxQualified) waLines.push("  Freebies: " + tier.freebies);
  }
  if (addonKeys.length > 0) {
    waLines.push("");
    waLines.push("✨ Little Extras (Add-Ons):");
    addonKeys.forEach((k) => {
      const info = VMAP[k];
      waLines.push("  - " + info.p.name + " (" + info.v.label + ") x" + singles[k] + " = " + info.v.srp * singles[k] + " AED");
    });
    waLines.push("  Add-Ons subtotal: " + addonsTotal + " AED");
  }
  if (shopSingleKeys.length > 0) {
    waLines.push("");
    waLines.push("🛍️ Single Items:");
    shopSingleKeys.forEach((k) => {
      const info = VMAP[k];
      waLines.push("  - " + info.p.name + " (" + info.v.label + ") x" + singles[k] + " = " + info.v.srp * singles[k] + " AED");
    });
  }
  waLines.push("");
  waLines.push("Subtotal: " + subtotal + " AED");
  if (milesOff > 0) waLines.push("✈️ Budol Miles Redeemed (50 miles): -10 AED");
  waLines.push("🚚 Delivery: " + (delivery === 0 ? "FREE" : delivery + " AED"));
  waLines.push("💰 Total: " + grandTotal + " AED");
  if (member) waLines.push("✈️ Budol Miles to earn: +" + earnedMiles + " miles");
  const waUrl = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(waLines.join("\n"));

  const invoiceLines: InvoiceLine[] = [];
  const boxCounts: Record<string, number> = {};
  boxItems.forEach((vid) => {
    boxCounts[vid] = (boxCounts[vid] || 0) + 1;
  });
  Object.keys(boxCounts).forEach((vid) => {
    const info = VMAP[vid];
    if (!info) return;
    const qty = boxCounts[vid];
    invoiceLines.push({
      name: info.p.name,
      variant: info.v.label,
      qty,
      unitPrice: info.v.srp,
      lineTotal: info.v.srp * qty,
      group: "box",
    });
  });
  addonKeys.forEach((k) => {
    const info = VMAP[k];
    invoiceLines.push({
      name: info.p.name,
      variant: "Add-On · " + info.v.label,
      qty: singles[k],
      unitPrice: info.v.srp,
      lineTotal: info.v.srp * singles[k],
      group: "addon",
    });
  });
  shopSingleKeys.forEach((k) => {
    const info = VMAP[k];
    invoiceLines.push({
      name: info.p.name,
      variant: info.v.label,
      qty: singles[k],
      unitPrice: info.v.srp,
      lineTotal: info.v.srp * singles[k],
      group: "single",
    });
  });
  const shippingLabel = freeShipByBox
    ? "FREE via " + tier.name
    : afterMiles >= FREE_AT
      ? "FREE (order 200+ AED)"
      : delivery === 0
        ? "FREE"
        : "20 AED (orders under 200 AED)";
  const invoicePayload: InvoicePayload = {
    customer: { name: "", phone: "", emirate: "", address: "" },
    box: boxItems.length > 0 ? {
      tierName: tier.name,
      emoji: tier.emoji,
      itemCount: boxItems.length,
      minItems: tier.minItems,
      qualified: boxQualified,
      discountPct: tier.discountPct,
      discountAed: boxDiscount,
      freebies: tier.freebies,
      freeShip: tier.freeShip,
    } : null,
    lines: invoiceLines,
    boxRaw: boxRawTotal,
    singlesTotal: shopSinglesTotal,
    addonsTotal,
    milesOff,
    delivery,
    shippingLabel,
    totalDue: grandTotal,
    logoSrc: imgUrl("melons-cotton-logo.jpg"),
  };

  const btn = (bg: string, extra?: CSSProperties): CSSProperties => ({
    background: bg,
    color: C.ink,
    border: "2px solid rgba(91,70,54,.14)",
    borderRadius: 999,
    padding: "10px 14px",
    fontWeight: 900,
    fontSize: 13,
    fontFamily: FONT,
    boxShadow: "0 3px 0 rgba(91,70,54,.12)",
    ...extra,
  });
  const card: CSSProperties = {
    background: C.white,
    borderRadius: 22,
    padding: 12,
    border: "2px solid " + C.honey,
    boxShadow: "0 5px 14px rgba(91,70,54,.07)",
  };
  const chip = (on: boolean): CSSProperties => ({
    background: on ? C.gold : C.cream,
    color: on ? C.white : C.ink,
    border: "1.5px solid " + (on ? C.gold : "rgba(91,70,54,.15)"),
    borderRadius: 999,
    padding: "3px 8px",
    fontSize: 10,
    fontWeight: 800,
    fontFamily: FONT,
    cursor: "pointer",
  });

  const sections: Sec[] = ["Food", "Beauty", "Health", "Accessories"];
  const visibleSecs = secFilter === "All" ? sections : [secFilter];
  const freePct = freeShipByBox ? 100 : Math.min(100, Math.round((afterMiles / FREE_AT) * 100));

  const renderProductCard = (p: Prod, mode: "box" | "shop") => {
    const vid = chosenVar[p.id] && p.vars.some((x) => x.id === chosenVar[p.id]) ? chosenVar[p.id] : p.vars[0].id;
    const v = p.vars.find((x) => x.id === vid) || p.vars[0];
    const q = singles[v.id] || 0;
    const inBoxCount = boxItems.filter((x) => x === v.id).length;
    return (
      <div key={p.id} className="mc-card" style={{ ...card, padding: 10, minWidth: 0, overflow: "visible", display: "flex", flexDirection: "column", justifyContent: "space-between", borderColor: (mode === "shop" ? q > 0 : inBoxCount > 0) ? C.gold : C.honey, borderWidth: (mode === "shop" ? q > 0 : inBoxCount > 0) ? 3 : 2 }}>
        <div>
          <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", background: C.cream, marginBottom: 8 }}>
            <img src={v.img || p.img} alt={p.name + " — " + v.label} loading="lazy" decoding="async" style={IMG_STYLE} />
            {p.badge ? <div style={{ position: "absolute", top: 6, left: 6 }}><Pill bg={p.badge.includes("Pick") ? C.butter : C.honey}>{p.badge}</Pill></div> : null}
            {p.addon ? <div style={{ position: "absolute", top: 6, right: 6 }}><Pill bg={C.pink}>Add-On</Pill></div> : null}
            {p.japan ? <div style={{ position: "absolute", bottom: 6, right: 6 }}><Pill bg={C.white} style={{ border: "1px solid " + C.gold }}>Sourced from Japan 🇯🇵</Pill></div> : null}
          </div>
          <div style={{ fontSize: 13, fontWeight: 900, lineHeight: 1.2 }}>{p.name}</div>
          <div style={{ fontSize: 10, color: C.soft, fontWeight: 700, marginTop: 2 }}>{p.note}</div>
          {v.warn ? <div style={{ marginTop: 4 }}><Pill bg={C.pink} style={{ color: "#9C3B28" }}>⚠️ {v.warn}</Pill></div> : null}
          {p.vars.length > 4 ? (
            <div style={{ marginTop: 6 }}>
              <div style={{ fontSize: 9, fontWeight: 900, color: C.soft, marginBottom: 3 }}>{p.optLabel}</div>
              <div style={{ position: "relative", minWidth: 0, maxWidth: "100%" }}>
                <button type="button" aria-label={p.optLabel} aria-expanded={openSelect === p.id} onClick={() => setOpenSelect(openSelect === p.id ? null : p.id)} style={{ width: "100%", maxWidth: "100%", minWidth: 0, boxSizing: "border-box", background: C.cream, color: C.ink, border: "2px solid " + C.gold, borderRadius: 12, padding: "7px 8px", fontFamily: FONT, fontWeight: 800, fontSize: 12, display: "flex", alignItems: "center", gap: 6, textAlign: "left", cursor: "pointer" }}>
                  <span style={{ flex: 1, minWidth: 0, whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word", lineHeight: 1.25 }}>{v.label}</span>
                  <span aria-hidden="true" style={{ flexShrink: 0 }}>{openSelect === p.id ? "▲" : "▼"}</span>
                </button>
                {openSelect === p.id ? (
                  <div
                    role="listbox"
                    aria-label={p.optLabel}
                    className="mc-variant-list"
                    style={{
                      marginTop: 4,
                      background: C.white,
                      border: "2px solid " + C.gold,
                      borderRadius: 12,
                      maxHeight: "min(220px, 42vh)",
                      overflowX: "hidden",
                      overflowY: "auto",
                      WebkitOverflowScrolling: "touch",
                      overscrollBehavior: "contain",
                      minWidth: 0,
                      maxWidth: "100%",
                    }}
                  >
                    {p.vars.map((x) => (
                      <button key={x.id} type="button" role="option" aria-selected={x.id === v.id} onClick={() => { setChosenVar({ ...chosenVar, [p.id]: x.id }); setOpenSelect(null); }} style={{ display: "block", width: "100%", maxWidth: "100%", minWidth: 0, boxSizing: "border-box", textAlign: "left", background: x.id === v.id ? C.butter : C.white, color: C.ink, border: "none", borderBottom: "1px solid rgba(91,70,54,.08)", padding: "7px 8px", fontFamily: FONT, fontWeight: 800, fontSize: 11, cursor: "pointer", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word", lineHeight: 1.25 }}>
                        {x.label} · {x.srp} AED
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ) : p.vars.length > 1 ? (
            <div style={{ marginTop: 6 }}>
              <div style={{ fontSize: 9, fontWeight: 900, color: C.soft, marginBottom: 3 }}>{p.optLabel}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                {p.vars.map((x) => (
                  <button key={x.id} onClick={() => setChosenVar({ ...chosenVar, [p.id]: x.id })} style={chip(x.id === v.id)}>
                    {x.label} · {x.srp}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
        <div style={{ marginTop: 8, paddingTop: 6, borderTop: "1px dashed rgba(91,70,54,.12)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
          <div style={{ fontSize: 16, fontWeight: 900, whiteSpace: "nowrap" }}>{v.srp} <span style={{ fontSize: 11 }}>AED</span></div>
          {mode === "box" ? (
            <button className="mc-btn" onClick={() => addBoxItem(v.id)} style={btn(inBoxCount > 0 ? C.gold : tier.ribbon, { padding: "6px 11px", fontSize: 11, color: inBoxCount > 0 ? C.white : C.ink })}>
              {inBoxCount > 0 ? "+1 (" + inBoxCount + ")" : "+ Box"}
            </button>
          ) : q === 0 ? (
            <button className="mc-btn" onClick={() => updateSingle(v.id, 1)} style={btn(C.melon, { padding: "6px 12px", fontSize: 11 })}>+ Add</button>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button className="mc-btn" onClick={() => updateSingle(v.id, -1)} style={btn(C.cream, { padding: "3px 9px", fontSize: 12 })}>−</button>
              <span style={{ fontWeight: 900, fontSize: 13 }}>{q}</span>
              <button className="mc-btn" onClick={() => updateSingle(v.id, 1)} style={btn(C.gold, { padding: "3px 9px", fontSize: 12, color: C.white })}>+</button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ background: "linear-gradient(180deg," + C.honey + " 0%," + C.cream + " 40%," + C.melon + " 120%)", minHeight: "100%", padding: "14px 10px 36px", fontFamily: FONT, color: C.ink, boxSizing: "border-box", overflowX: "clip" }}>
      <style>{CSS}</style>
      <div ref={topRef} style={{ maxWidth: 540, margin: "0 auto", background: C.cream, borderRadius: 30, border: "4px solid " + C.white, boxShadow: "0 12px 36px rgba(91,70,54,.16)", padding: "12px 12px 24px" }}>

        {/* HEADER */}
        <div style={{ position: "relative", backgroundImage: "radial-gradient(rgba(201,169,110,.28) 2px, transparent 2.5px), linear-gradient(160deg," + C.honey + "," + C.cream + " 72%)", backgroundSize: "18px 18px, 100% 100%", borderRadius: 24, padding: "18px 14px 14px", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center" }}><Melon size={72} /></div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 8, minWidth: 0 }}>
            <img
              src={imgUrl("melons-cotton-logo.jpg")}
              alt="Melons & Cotton logo"
              width={56}
              height={56}
              decoding="async"
              style={{
                width: "clamp(44px, 12vw, 56px)",
                height: "clamp(44px, 12vw, 56px)",
                borderRadius: "50%",
                objectFit: "cover",
                objectPosition: "center",
                flexShrink: 0,
                display: "block",
                background: "#F7A8C8",
                border: "2px solid " + C.white,
                boxShadow: "0 3px 10px rgba(91,70,54,.16), 0 0 0 1.5px rgba(201,169,110,.42)",
              }}
            />
            <div style={{ fontSize: "clamp(20px, 6vw, 26px)", fontWeight: 900, letterSpacing: -0.5, lineHeight: 1.1, textAlign: "left", minWidth: 0 }}>Melons <span style={{ color: C.gold }}>&</span> Cotton</div>
          </div>
          <div style={{ fontSize: 13, fontWeight: 800, color: C.soft }}>✿ Tita's Budol Finds ✿</div>
          <div style={{ display: "inline-block", marginTop: 8, background: C.white, border: "2px dotted " + C.gold, borderRadius: 999, padding: "4px 14px", fontSize: 13, fontWeight: 900 }}>🎆 Start 2027 with a budol 🍀</div>
        </div>

        {/* NEW YEAR DROP TIMELINE BANNER */}
        <div style={{ ...card, marginTop: 10, background: C.butter, borderColor: C.gold }}>
          <div style={{ fontSize: 13, fontWeight: 900, marginBottom: 6 }}>🗓️ New Year Drop 2027 Schedule</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: 11, fontWeight: 800 }}>
            <div style={{ background: C.white, borderRadius: 12, padding: "6px 8px" }}>🛒 Customer Cut-off<br /><b>Sun, Dec 27, 2026</b></div>
            <div style={{ background: C.white, borderRadius: 12, padding: "6px 8px" }}>📦 Cargo Cut-off<br /><b>Wed, Dec 30, 2026</b></div>
            <div style={{ background: C.white, borderRadius: 12, padding: "6px 8px" }}>✈️ Dubai Arrival<br /><b>Jan 3 – Jan 4, 2027</b></div>
            <div style={{ background: C.white, borderRadius: 12, padding: "6px 8px" }}>🚚 UAE Delivery<br /><b>Jan 5 – Jan 6, 2027</b></div>
          </div>
        </div>

        {/* SEASON SWITCHER */}
        <div style={{ display: "flex", gap: 6, overflowX: "auto", padding: "10px 2px 4px" }}>
          {SEASONS.map((s) => (
            <button key={s.id} className="mc-btn" onClick={() => setSay(s.live ? "You're shopping New Year Drop 2027 🎆" : s.name + " is coming soon! Join Budol Miles for early alerts ✿")} style={{ ...btn(s.live ? C.melon : C.white, { padding: "6px 12px", fontSize: 11, whiteSpace: "nowrap", opacity: s.live ? 1 : 0.78 }), borderStyle: s.live ? "solid" : "dashed" }}>
              {s.emoji} {s.name} <span style={{ fontSize: 9, color: C.soft }}>· {s.sub}</span>
            </button>
          ))}
        </div>

        {/* MASCOT BAR + LIVE CART */}
        <div style={{ margin: "8px 0 10px", padding: "8px 10px", background: "rgba(251,247,240,.97)", borderRadius: 18, border: "2px solid " + tier.ribbon, boxShadow: "0 5px 14px rgba(91,70,54,.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Melon size={34} animate={false} />
            <div style={{ flex: 1, fontSize: 11, fontWeight: 800, lineHeight: 1.25 }}>{say}</div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: C.soft }}>{boxItems.length > 0 ? tier.name + " (" + boxItems.length + ")" : "Cart"}{addonsCount > 0 ? " + " + addonsCount + " extra" : ""}{shopSinglesCount > 0 ? " + " + shopSinglesCount + " single" : ""}</div>
              <div style={{ fontSize: 16, fontWeight: 900 }}>{grandTotal} AED</div>
              {member ? <div style={{ fontSize: 9, fontWeight: 900, color: C.soft }}>✈️ +{earnedMiles} miles</div> : null}
            </div>
          </div>
        </div>

        {/* MAIN TABS */}
        <div style={{ display: "flex", gap: 4, background: C.white, borderRadius: 999, padding: 4, border: "2px solid " + C.honey, marginBottom: 12 }}>
          {([
            ["boxes", "📦 Boxes"],
            ["shop", "🛍️ Shop"],
            ["miles", "✈️ Miles"],
            ["faq", "❓ FAQ"],
          ] as const).map(([k, lbl]) => (
            <button key={k} className="mc-btn" onClick={() => setTab(k)} style={{ flex: 1, border: "none", borderRadius: 999, padding: "8px 2px", fontFamily: FONT, fontWeight: 900, fontSize: 11, whiteSpace: "nowrap", color: C.ink, background: tab === k ? C.melon : "transparent" }}>{lbl}</button>
          ))}
        </div>

        {/* TAB 1: BUDOL BOX BUILDER */}
        {tab === "boxes" ? (
          <div>
            {boxStep === 1 ? (
              <div>
                <div style={{ fontSize: 15, fontWeight: 900, marginBottom: 4 }}>Pick Your Box 🎀</div>
                <div style={{ fontSize: 11, color: C.soft, fontWeight: 700, marginBottom: 10 }}>Step 1 of 4 · Choose a Budol Box, then fill it with main items. Little Extras come after and never use up box slots.</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10, marginBottom: 12 }}>
                  {BOX_TIERS.map((t) => (
                    <div
                      key={t.id}
                      className="mc-card"
                      role="button"
                      tabIndex={0}
                      onClick={() => startBox(t)}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); startBox(t); } }}
                      style={{ ...card, position: "relative", borderColor: t.ribbon, borderWidth: 2, background: C.white, cursor: "pointer" }}
                    >
                      <div style={{ position: "absolute", top: 10, right: 8, background: t.ribbon, fontSize: 10, fontWeight: 900, padding: "3px 12px", borderRadius: 999 }}>🎀 {t.ribbonName}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 46, height: 46, borderRadius: 16, background: t.ribbon, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{t.emoji}</div>
                        <div>
                          <div style={{ fontSize: 16, fontWeight: 900 }}>{t.name}</div>
                          <div style={{ fontSize: 11, fontWeight: 800, color: C.soft }}>{t.tag}</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                        <Pill bg={C.white}>{t.freebies}</Pill>
                        {t.freeShip ? <Pill bg={C.honey}>🚚 FREE Delivery</Pill> : null}
                        {t.discountPct > 0 ? <Pill bg={C.gold} style={{ color: C.white }}>✨ {t.discountPct}% OFF</Pill> : null}
                        <Pill bg={C.sky}>✈️ {t.milesMult}x Budol Miles</Pill>
                      </div>
                      <button className="mc-btn" onClick={(e) => { e.stopPropagation(); startBox(t); }} style={btn(t.ribbon, { width: "100%", marginTop: 10, padding: "10px 12px", fontSize: 13 })}>
                        Build This Box
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {boxStep === 2 ? (
              <div style={{ paddingBottom: 72 }}>
                <div style={{ ...card, marginBottom: 12, borderColor: tier.ribbon, borderWidth: 3, position: "sticky", top: 8, zIndex: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <button className="mc-btn" onClick={() => goBoxStep(1)} style={btn(C.cream, { padding: "6px 10px", fontSize: 11 })}>← Change Box</button>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 900, fontSize: 13 }}>{tier.emoji} {tier.name}</div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: C.soft }}>{boxItems.length} / {tier.maxItems} items</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
                    {Array.from({ length: tier.maxItems }).map((_, idx) => (
                      <div key={idx} style={{ flex: 1, height: 9, borderRadius: 999, background: idx < boxItems.length ? tier.ribbon : C.cream, border: "1px solid rgba(91,70,54,.14)" }} />
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="mc-btn" onClick={() => fillCurated(tier)} style={btn(C.white, { flex: 1, padding: "7px 8px", fontSize: 11 })}>✨ Auto-fill Curated Picks</button>
                    <button className="mc-btn" onClick={() => setBoxItems([])} style={btn(C.cream, { padding: "7px 10px", fontSize: 11 })}>Clear</button>
                  </div>
                </div>
                <div style={{ ...card, marginBottom: 12, borderColor: tier.ribbon }}>
                  {boxItems.length > 0 ? (
                    <div>
                      {boxItems.map((vid, idx) => {
                        const info = VMAP[vid];
                        if (!info) return null;
                        return (
                          <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, fontSize: 11, fontWeight: 800, padding: "3px 0", borderBottom: "1px dashed rgba(91,70,54,.12)" }}>
                            <span style={{ minWidth: 0, flex: 1 }}>{idx + 1}. {info.p.name} ({info.v.label})</span>
                            <span style={{ flexShrink: 0, whiteSpace: "nowrap" }}>{info.v.srp} AED <button onClick={() => removeBoxItem(idx)} style={{ background: "none", border: "none", color: "#B5543A", fontWeight: 900, cursor: "pointer", marginLeft: 4 }}>✕</button></span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={{ fontSize: 11, color: C.soft, fontWeight: 700 }}>Tap "+ Box" on main items below. Add-Ons wait until the next step.</div>
                  )}
                </div>

                <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 10 }}>
                  {(["Food", "Beauty", "Health", "Accessories", "All"] as const).map((s) => (
                    <button key={s} onClick={() => setSecFilter(s)} style={chip(secFilter === s)}>{s}</button>
                  ))}
                </div>

                {visibleSecs.map((sec) => {
                  const items = PRODUCTS.filter((p) => p.sec === sec && !p.addon);
                  if (items.length === 0) return null;
                  return (
                    <div key={sec} style={{ marginBottom: 14 }}>
                      <div style={{ fontSize: 14, fontWeight: 900, marginBottom: 8 }}>{sec === "Food" ? "🍡" : sec === "Beauty" ? "💄" : sec === "Health" ? "🍵" : "🎀"} {sec}</div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                        {items.map((p) => renderProductCard(p, "box"))}
                      </div>
                    </div>
                  );
                })}

                <div style={{ position: "sticky", bottom: 8, zIndex: 7, marginTop: 8 }}>
                  <button
                    className="mc-btn"
                    disabled={!boxQualified}
                    onClick={() => { if (boxQualified) goBoxStep(3); }}
                    style={btn(boxQualified ? tier.ribbon : C.cream, { width: "100%", padding: "12px 14px", fontSize: 14, opacity: boxQualified ? 1 : 0.7, cursor: boxQualified ? "pointer" : "not-allowed" })}
                  >
                    {boxQualified ? "Next: Little Extras →" : "Add " + (tier.minItems - boxItems.length) + " more to continue"}
                  </button>
                </div>
              </div>
            ) : null}

            {boxStep === 3 ? (
              <div style={{ paddingBottom: 72 }}>
                <div style={{ ...card, marginBottom: 12, background: C.butter, borderColor: C.gold, borderWidth: 3 }}>
                  <button className="mc-btn" onClick={() => goBoxStep(2)} style={btn(C.white, { padding: "6px 10px", fontSize: 11, marginBottom: 8 })}>← Back to Box</button>
                  <div style={{ fontSize: 16, fontWeight: 900, marginBottom: 4 }}>Want to Add Little Extras? ✨</div>
                  <div style={{ fontSize: 12, fontWeight: 800, lineHeight: 1.4 }}>These small treats & trinkets don't use up your box slots — add as many as you like!</div>
                  <div style={{ fontSize: 11, color: C.soft, fontWeight: 700, marginTop: 6 }}>{addonsCount > 0 ? addonsCount + " extra" + (addonsCount === 1 ? "" : "s") + " · " + addonsTotal + " AED" : "Optional · skip if you like"}</div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginBottom: 12 }}>
                  {PRODUCTS.filter((p) => p.addon).map((p) => renderProductCard(p, "shop"))}
                </div>
                <div style={{ position: "sticky", bottom: 8, zIndex: 7 }}>
                  <button className="mc-btn" onClick={() => goBoxStep(4)} style={btn(C.gold, { width: "100%", padding: "12px 14px", fontSize: 14, color: C.white })}>
                    {addonsCount > 0 ? "Continue to Checkout → · " + addonsCount + " extra" + (addonsCount === 1 ? "" : "s") + " · " + addonsTotal + " AED" : "Skip & Checkout →"}
                  </button>
                </div>
              </div>
            ) : null}

            {boxStep === 4 ? (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, gap: 8 }}>
                  <button className="mc-btn" onClick={() => goBoxStep(3)} style={btn(C.cream, { padding: "6px 10px", fontSize: 11 })}>← Back to Little Extras</button>
                  <div style={{ fontSize: 15, fontWeight: 900 }}>Review & Checkout 🧾</div>
                </div>
                <div style={{ ...card, marginBottom: 10, borderColor: tier.ribbon, borderWidth: 3 }}>
                  <div style={{ fontWeight: 900, fontSize: 14, marginBottom: 6 }}>{tier.emoji} Your Box Items ({boxItems.length})</div>
                  {boxItems.map((vid, idx) => {
                    const info = VMAP[vid];
                    if (!info) return null;
                    return (
                      <div key={idx} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, fontWeight: 800, padding: "4px 0", borderBottom: "1px dashed rgba(91,70,54,.12)" }}>
                        <span>{idx + 1}. {info.p.name} ({info.v.label})</span>
                        <span style={{ whiteSpace: "nowrap" }}>{info.v.srp} AED</span>
                      </div>
                    );
                  })}
                  <div style={{ marginTop: 8, fontSize: 12, fontWeight: 900 }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Box subtotal</span><span>{boxRawTotal} AED</span></div>
                    {boxDiscount > 0 ? <div style={{ display: "flex", justifyContent: "space-between", color: "#4E8B42" }}><span>Queen {tier.discountPct}% Off</span><span>−{boxDiscount} AED</span></div> : null}
                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Box total</span><span>{boxNet} AED</span></div>
                  </div>
                </div>
                <div style={{ ...card, marginBottom: 10, background: C.butter, borderColor: C.gold }}>
                  <div style={{ fontWeight: 900, fontSize: 14, marginBottom: 6 }}>✨ Little Extras (Add-Ons)</div>
                  {addonKeys.length === 0 ? (
                    <div style={{ fontSize: 11, color: C.soft, fontWeight: 700 }}>No little extras added.</div>
                  ) : (
                    addonKeys.map((k) => {
                      const info = VMAP[k];
                      return (
                        <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, fontWeight: 800, padding: "4px 0", borderBottom: "1px dashed rgba(91,70,54,.12)" }}>
                          <span>{info.p.name} ({info.v.label}) ×{singles[k]}</span>
                          <span style={{ whiteSpace: "nowrap" }}>{info.v.srp * singles[k]} AED</span>
                        </div>
                      );
                    })
                  )}
                  {addonsCount > 0 ? <div style={{ marginTop: 8, fontSize: 12, fontWeight: 900, display: "flex", justifyContent: "space-between" }}><span>Add-Ons subtotal</span><span>{addonsTotal} AED</span></div> : null}
                </div>
                {shopSinglesCount > 0 ? (
                  <div style={{ ...card, marginBottom: 10 }}>
                    <div style={{ fontWeight: 900, fontSize: 14, marginBottom: 6 }}>🛍️ Single Items ({shopSinglesCount})</div>
                    {shopSingleKeys.map((k) => {
                      const info = VMAP[k];
                      return (
                        <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, fontWeight: 800, padding: "4px 0", borderBottom: "1px dashed rgba(91,70,54,.12)" }}>
                          <span>{info.p.name} ({info.v.label}) ×{singles[k]}</span>
                          <span style={{ whiteSpace: "nowrap" }}>{info.v.srp * singles[k]} AED</span>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* TAB 2: SHOP SINGLE ITEMS + FREEBIES SHOWCASE */}
        {tab === "shop" ? (
          <div>
            <div style={{ fontSize: 15, fontWeight: 900, marginBottom: 4 }}>Shop Single Items 🛍️</div>
            <div style={{ fontSize: 11, color: C.soft, fontWeight: 700, marginBottom: 8 }}>Sorted by price in each section. Free delivery from 200 AED (or build a Tita Treat / Queen box!).</div>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 10 }}>
              {(["Food", "Beauty", "Health", "Accessories", "All"] as const).map((s) => (
                <button key={s} onClick={() => { setShopAddonsOnly(false); setSecFilter(s); }} style={chip(!shopAddonsOnly && secFilter === s)}>{s}</button>
              ))}
              <button onClick={() => setShopAddonsOnly(true)} style={chip(shopAddonsOnly)}>Add-Ons</button>
            </div>
            {shopAddonsOnly ? (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 14, fontWeight: 900, marginBottom: 8 }}>✨ Add-Ons</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                  {PRODUCTS.filter((p) => p.addon).map((p) => renderProductCard(p, "shop"))}
                </div>
              </div>
            ) : visibleSecs.map((sec) => (
              <div key={sec} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 14, fontWeight: 900, marginBottom: 8 }}>{sec === "Food" ? "🍡" : sec === "Beauty" ? "💄" : sec === "Health" ? "🍵" : "🎀"} {sec}</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                  {PRODUCTS.filter((p) => p.sec === sec).map((p) => renderProductCard(p, "shop"))}
                </div>
              </div>
            ))}

            {/* FREEBIES SHOWCASE */}
            <div style={{ ...card, background: C.butter, borderColor: C.gold, marginTop: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 900, marginBottom: 4 }}>🎁 Box Freebies Showcase (Not Sold Separately!)</div>
              <div style={{ fontSize: 11, color: C.soft, fontWeight: 700, marginBottom: 8 }}>Included free inside Budol Boxes: Lite gets Card & Sticker · Tita Treat adds Scrunchie or Gel Pen · Queen gets ALL!</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div style={{ background: C.white, borderRadius: 16, padding: 8, textAlign: "center" }}>
                  <img src={imgUrl("freebie_gel_pen.jpg")} alt="Cute Cartoon Gel Pens" loading="lazy" decoding="async" style={IMG_STYLE} />
                  <div style={{ fontSize: 11, fontWeight: 900, marginTop: 4 }}>🖊️ Cute Cartoon Gel Pens</div>
                  <div style={{ fontSize: 9, color: C.soft, fontWeight: 700 }}>Cola, Ice Cream, Burger, Bear Paw</div>
                </div>
                <div style={{ background: C.white, borderRadius: 16, padding: 8, textAlign: "center" }}>
                  <img src={imgUrl("freebie_lucky_coin.jpg")} alt="2027 Lucky Coin Red Bag Set" loading="lazy" decoding="async" style={IMG_STYLE} />
                  <div style={{ fontSize: 11, fontWeight: 900, marginTop: 4 }}>🪙 2027 Lucky Coin Red Bag</div>
                  <div style={{ fontSize: 9, color: C.soft, fontWeight: 700 }}>Queen Box exclusive + Large Scrunchies (4 designs)</div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* TAB 3: BUDOL MILES */}
        {tab === "miles" ? (
          <div style={{ ...card, background: "linear-gradient(160deg," + C.white + "," + C.sky + ")" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 16, fontWeight: 900 }}>✈️ Budol Miles</div>
              <Pill bg={C.butter}>Members Only · Free Sign-Up</Pill>
            </div>
            <div style={{ fontSize: 11, color: C.soft, fontWeight: 700, margin: "6px 0 10px" }}>
              Earn <b>1 mile per 10 AED</b> on orders of <b>50+ AED</b> (<b>2x miles on Budol Boxes!</b>). Redeem from <b>50 miles = 10 AED off</b> (1 redemption per order). Miles expire after 2 seasons, then reset.
            </div>
            <div style={{ background: C.white, borderRadius: 16, padding: 10, marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 900 }}>🎟️ Free Member Status</div>
                <div style={{ fontSize: 10, color: C.soft, fontWeight: 700 }}>{member ? "Active — earning & redeeming enabled" : "Join free on WhatsApp to earn miles"}</div>
              </div>
              <button className="mc-btn" onClick={() => setMember(!member)} style={btn(member ? C.gold : C.honey, { padding: "6px 14px", fontSize: 11, color: member ? C.white : C.ink })}>{member ? "Member ✓" : "Join Free"}</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
              <div style={{ background: C.white, borderRadius: 16, padding: 10, textAlign: "center" }}>
                <div style={{ fontSize: 10, color: C.soft, fontWeight: 800 }}>Your Miles Balance</div>
                <div style={{ fontSize: 22, fontWeight: 900 }}>{member ? memberBalance - (redeemMiles ? 50 : 0) : 0} ✈️</div>
              </div>
              <div style={{ background: C.white, borderRadius: 16, padding: 10, textAlign: "center" }}>
                <div style={{ fontSize: 10, color: C.soft, fontWeight: 800 }}>This Order Earns</div>
                <div style={{ fontSize: 22, fontWeight: 900 }}>+{earnedMiles} ✈️</div>
              </div>
            </div>
            <div style={{ background: C.butter, border: "2px dashed " + C.gold, borderRadius: 16, padding: 10, marginBottom: 10, textAlign: "center" }}>
              <div style={{ fontSize: 11, fontWeight: 900 }}>⏳ Season Expiry Countdown: <b>{daysToReset} days left</b></div>
              <div style={{ fontSize: 10, color: C.soft, fontWeight: 700 }}>Valid across 2 seasons (New Year 2027 + Ramadan & Eid 2027), then resets Jun 1, 2027.</div>
            </div>
            <button className="mc-btn" disabled={!member || memberBalance < 50} onClick={() => setRedeemMiles(!redeemMiles)} style={btn(redeemMiles ? C.gold : C.melon, { width: "100%", color: redeemMiles ? C.white : C.ink })}>
              {redeemMiles ? "✓ 50 Miles Redeemed (−10 AED applied)" : "Redeem 50 Miles for 10 AED Off (1 per order)"}
            </button>
          </div>
        ) : null}

        {/* TAB 4: FAQ */}
        {tab === "faq" ? (
          <div>
            <div style={{ fontSize: 15, fontWeight: 900, marginBottom: 8 }}>Frequently Asked Questions 💌</div>
            {FAQS.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={i} style={{ ...card, marginBottom: 8, padding: 0, overflow: "hidden" }}>
                  <button onClick={() => setOpenFaq(open ? -1 : i)} style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: "11px 12px", fontFamily: FONT, fontWeight: 900, fontSize: 13, color: C.ink, display: "flex", justifyContent: "space-between", cursor: "pointer" }}>
                    <span>{f.q}</span><span>{open ? "▲" : "▼"}</span>
                  </button>
                  {open ? <div style={{ padding: "0 12px 12px", fontSize: 12, fontWeight: 700, color: C.soft, lineHeight: 1.45 }}>{f.a}</div> : null}
                </div>
              );
            })}
          </div>
        ) : null}

        {/* FREE DELIVERY PROGRESS BAR + ORDER SUMMARY + WHATSAPP BUTTON */}
        {tab !== "boxes" || boxStep === 4 ? (
        <div style={{ ...card, marginTop: 14, borderColor: C.gold, borderWidth: 3 }}>
          <div style={{ fontSize: 14, fontWeight: 900, marginBottom: 6 }}>🧾 Your Order Summary</div>
          <div style={{ background: C.cream, borderRadius: 14, padding: "8px 10px", marginBottom: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>
              <span>{freeShipByBox ? "🎉 Free delivery unlocked via " + tier.name + "!" : afterMiles >= FREE_AT ? "🎉 Free delivery unlocked!" : "🚚 Add " + (FREE_AT - afterMiles) + " AED more for FREE delivery"}</span>
              <span>{delivery === 0 ? "FREE" : delivery + " AED"}</span>
            </div>
            <div style={{ height: 10, borderRadius: 999, background: C.white, overflow: "hidden" }}>
              <div style={{ width: freePct + "%", height: "100%", background: freeShip ? C.gold : "#A9D49A", transition: "width .3s ease" }} />
            </div>
          </div>

          <div style={{ fontSize: 12, fontWeight: 800, lineHeight: 1.6 }}>
            {boxItems.length > 0 ? <div style={{ display: "flex", justifyContent: "space-between" }}><span>{tier.emoji} {tier.name} ({boxItems.length} items)</span><span>{boxRawTotal} AED</span></div> : null}
            {boxDiscount > 0 ? <div style={{ display: "flex", justifyContent: "space-between", color: "#4E8B42" }}><span>Queen {tier.discountPct}% Off</span><span>−{boxDiscount} AED</span></div> : null}
            {addonsCount > 0 ? <div style={{ display: "flex", justifyContent: "space-between" }}><span>✨ Little Extras ({addonsCount})</span><span>{addonsTotal} AED</span></div> : null}
            {shopSinglesCount > 0 ? <div style={{ display: "flex", justifyContent: "space-between" }}><span>🛍️ Single Items ({shopSinglesCount})</span><span>{shopSinglesTotal} AED</span></div> : null}
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>{subtotal} AED</span></div>
            {milesOff > 0 ? <div style={{ display: "flex", justifyContent: "space-between", color: "#4E8B42" }}><span>✈️ Budol Miles (50 pts)</span><span>−10 AED</span></div> : null}
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>🚚 UAE Delivery</span><span>{delivery === 0 ? "FREE" : delivery + " AED"}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid " + C.ink, marginTop: 6, paddingTop: 6, fontSize: 18, fontWeight: 900 }}>
              <span>Total</span><span>{grandTotal} AED</span>
            </div>
          </div>

          <InvoiceCustomerForm customer={invoiceCustomer} onChange={setInvoiceCustomer} />

          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="mc-btn" style={{ display: "block", textAlign: "center", textDecoration: "none", marginTop: 10, ...btn("#25D366", { color: C.white, borderColor: "#1DA851", fontSize: 14, padding: "12px 16px", lineHeight: 1.3 }) }}>
            💬 Send Order on WhatsApp<br />
            <span style={{ whiteSpace: "nowrap" }}>(+971 56 492 0575)</span>
          </a>
          <InvoiceActions
            canCheckout={boxItems.length > 0 || singlesCount > 0}
            payload={invoicePayload}
            customer={invoiceCustomer}
            btn={btn}
          />
          <div style={{ fontSize: 10, color: C.soft, fontWeight: 700, textAlign: "center", marginTop: 6 }}>
            Pre-order only · Full payment via Bank Transfer, Ziina or GCash before Sun, Dec 27 · UAE Delivery Jan 5–6, 2027.
          </div>
        </div>
        ) : null}

      </div>
    </div>
  );
}
