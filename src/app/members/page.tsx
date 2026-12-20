import type { Metadata } from "next";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { MembersClient } from "@/components/modules/MembersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ทำเนียบคณะกรรมการสภานักเรียน รุ่นที่ 55",
  description: "โครงสร้างและรายชื่อคณะกรรมการสภานักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55 ปีการศึกษา 2569",
};

export default async function MembersPage() {
  const { members, identity } = await fetchPublicSnapshot();
  return <MembersClient members={members} identity={identity} />;
}
