import { fmtMoney } from "../../../lib/currency";
import { useEffect, useState } from "react";
import "./Widgets.css";
import { useDashboardData } from "../../../hooks/useDashboardData";
import { supabase } from "../../../lib/supabase";
import { getContributionDay } from "../../../services/accountService";
import { fmtDate } from "../../../lib/prefs";
import { nextContributionDate } from "../../../lib/stats";

function MonthlyContribution() {
  const { monthlyContribution } = useDashboardData();
  const [day, setDay] = useState<number | null>(null);

  useEffect(() => {
    supabase.auth.getUser()
      .then(({ data: { user } }) => (user ? getContributionDay(user.id) : null))
      .then(setDay)
      .catch(console.error);
  }, []);

  return (
    <div className="expenses widget">
      <h2 className="card-title">Monthly contribution</h2>
      <p className="card-value">{fmtMoney(monthlyContribution)}</p>
      <div className="card-box">
        <span className="card-text">
          {day ? `Next contribution: ${fmtDate(nextContributionDate(day))}` : "Set a contribution day in Settings"}
        </span>
      </div>
    </div>
  );
}

export default MonthlyContribution;
