import type { Metadata } from "next";
import { HousesClient } from "@/components/modules/HousesClient";

export const metadata: Metadata = {
  title: "คณะสีทั้ง 5 คณะ ปีการศึกษา 2569",
  description:
    "ตรวจสอบสังกัดคณะสีจากห้องเรียน ม.1–ม.6 คณะสุรสีห์ รพีพัฒน์ ศักดิ์ธำรง มนภักดี และตรีจงรักษ์ โรงเรียนสุรศักดิ์มนตรี",
};

export default function HousesPage() {
  return <HousesClient />;
}
