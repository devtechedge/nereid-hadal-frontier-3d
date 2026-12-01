"use client";

import dynamic from "next/dynamic";
import LoadingScreen from "./interface/LoadingScreen";

const Experience = dynamic(() => import("./Experience"), {
  ssr: false,
  loading: () => <LoadingScreen />,
});

export default function ClientExperience() {
  return <Experience />;
}
