import { fmtMoney } from "../../../lib/currency";
import "./Widgets.css"
import { fmtPct, pctClass } from "../../../lib/stats";
import { useDashboardData } from "../../../hooks/useDashboardData";

function TotalBalance() {
    const { totalBalance, balanceChange } = useDashboardData();

  return (
  <div className="total-balance widget">
            <h2 className="card-title">
              Total balance
            </h2>

            <p className="card-value">
              {fmtMoney(totalBalance)}
            </p>

            <div className="card-box">
              <div className={`percentage-box ${pctClass(balanceChange)}`}>
                <span className="card-percentage">
                  {fmtPct(balanceChange)}
                </span>
              </div>

              <span className="card-text">
                vs last month
              </span>
            </div>
  </div>
  );
}

export default TotalBalance;