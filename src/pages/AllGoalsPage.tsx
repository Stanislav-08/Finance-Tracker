import { baseCurrency, fmtMoney } from "../lib/currency";
import "./AllGoalsPage.css";
import { useEffect, useState } from "react";
import { depositToGoal, getSavingsGoals } from "../services/accountService";
import { supabase } from "../lib/supabase";
import { fmtDate } from "../lib/prefs";

interface SavingsGoal {
  id: string;
  categoryId: string;
  name: string;
  target: number | string;
  current: number | string;
  deadline: string | null;
  category: {
    name: string;
  };
}

function AllGoalsPage() {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);

  async function deposit(goalId: string) {
    const v = Number(prompt(`Amount to add (${baseCurrency()}):`));
    if (!(v > 0)) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await depositToGoal(user.id, goalId, v);
    setGoals(await getSavingsGoals(user.id));
  }

  useEffect(() => {
    async function loadGoals() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const data = await getSavingsGoals(user.id);

        setGoals(data);
      } catch (error) {
        console.error(
          "Failed to load savings goals:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadGoals();
  }, []);

  if (loading) {
    return <div className="all-goals-page">Loading goals...</div>;
  }

  return (
    <div className="all-goals-page">
      <div className="page-title">
        <h1>All Goals</h1>
      </div>

      {goals.length === 0 ? (
        <p>No savings goals found.</p>
      ) : (
        <div className="goals-list">
          {goals.map((goal) => {
            const target = Number(goal.target);
            const current = Number(goal.current);

            const percentage =
              target > 0
                ? Math.min(
                    100,
                    Math.round((current / target) * 100)
                  )
                : 0;

            return (
              <div
                className="goal-card"
                key={goal.id}
              >
                <div className="goal-header">
                  <div>
                    <h2>{goal.name}</h2>

                    <span>
                      {goal.category.name}
                    </span>
                  </div>

                  <strong>
                    {percentage}%
                  </strong>
                </div>

                <div className="goal-amount">
                  <strong>
                    {fmtMoney(current)}
                  </strong>

                  <span>
                    of {fmtMoney(target)}
                  </span>
                </div>

                <div className="progress-bar">
                  <div
                    className="current-progress"
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>

                <div className="goal-footer">
                  <button onClick={() => deposit(goal.id)}>Add money</button>
                  <span>
                    {goal.deadline
                      ? fmtDate(goal.deadline)
                      : "No deadline"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AllGoalsPage;