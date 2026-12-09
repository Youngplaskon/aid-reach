import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackVisit } from "@/lib/trackVisit";

const VisitTracker = () => {
  const { pathname } = useLocation();
  useEffect(() => { trackVisit(pathname); }, [pathname]);
  return null;
};
export default VisitTracker;
