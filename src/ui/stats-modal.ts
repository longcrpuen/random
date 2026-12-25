import { store } from '../core/store';
import { PickEngine } from '../core/engine';
import type { Person, PickResult } from '../core/types';
import { DOM_Z_INDEX } from '../core/layer-registry';
import { escapeHtml, installFocusTrap } from './dom-utils';
import { icons } from './icons';

export class PickStatsModal {
  private host: HTMLElement | null = null;
  private backdrop: HTMLElement | null = null;
  public isOpen = false;
  private keydownHandler: ((e: KeyboardEvent) => void) | null = null;
  private cleanupFocusTrap: (() => void) | null = null;
  private simResults: Array<{ person: Person; count: number; pct: number }> | null = null;
  private simSummary: { total: number; mean: number; stdDev: number; isFair: boolean } | null = null;

  constructor(host?: HTMLElement) {
    this.host = host ?? null;
  }

  public show(host?: HTMLElement): void {
    this.open(host);
  }

  public open(host?: HTMLElement): void {
    this.close();
    if (host) {
      this.host = host;
    }

    if (typeof document === 'undefined') return;

    if (document.body) {
      document.body.classList.add('modal-open');
    }

    const mountTarget = this.host || document.getElementById('modal-host') || document.body;
    if (!mountTarget) return;

    const backdrop = document.createElement('div');
    backdrop.id = 'pick-stats-modal';
    backdrop.className = 'modal-backdrop';
    backdrop.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(38, 18, 28, 0.58);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      z-index: ${DOM_Z_INDEX.MODAL_BACKDROP};
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      box-sizing: border-box;
    `;

    this.backdrop = backdrop;
    this.isOpen = true;
    this.render();
    mountTarget.appendChild(backdrop);

    backdrop.onclick = (e) => {
      if (e.target === backdrop) this.close();
    };

    if (typeof window !== 'undefined') {
      this.keydownHandler = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && this.isOpen) {
          e.preventDefault();
          e.stopPropagation();
          this.close();
        }
      };
      window.addEventListener('keydown', this.keydownHandler, true);
    }

    this.cleanupFocusTrap = installFocusTrap(backdrop);
  }

  public close(): void {
    this.isOpen = false;
    if (this.keydownHandler && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.keydownHandler, true);
      this.keydownHandler = null;
    }
    if (this.cleanupFocusTrap) {
      const cleanup = this.cleanupFocusTrap;
      this.cleanupFocusTrap = null;
      cleanup();
    }
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('modal-open');
    }
    if (this.backdrop && this.backdrop.parentElement) {
      this.backdrop.parentElement.removeChild(this.backdrop);
    }
    this.backdrop = null;
  }

  public destroy(): void {
    this.close();
  }

  private render(): void {
    if (!this.backdrop) return;

    const state = store.getState();
    const history = state.history || [];
    const persons = state.persons || [];
    const modeStatsData = PickEngine.getSessionPickStats();

    // 1. KPI Calculations
    const totalRounds = history.length;
    let totalWins = 0;
    const personWinCounts: Record<string, number> = {};
    for (const p of persons) {
      personWinCounts[p.id] = 0;
    }

    for (const res of history) {
      for (const winner of res.chosen) {
        totalWins++;
        personWinCounts[winner.id] = (personWinCounts[winner.id] || 0) + 1;
      }
    }

    const activePersonsCount = persons.filter((p) => p.weight > 0).length || persons.length || 1;
    const avgWinRate = totalRounds > 0 ? ((totalWins / (activePersonsCount * totalRounds)) * 100).toFixed(1) : '0.0';

    // Tính độ lệch chuẩn của số lần trúng
    const winValues = Object.values(personWinCounts);
    const meanWins = winValues.length > 0 ? winValues.reduce((a, b) => a + b, 0) / winValues.length : 0;
    const variance =
      winValues.length > 0
        ? winValues.reduce((acc, val) => acc + Math.pow(val - meanWins, 2), 0) / winValues.length
        : 0;
    const stdDev = Math.sqrt(variance).toFixed(2);

    // 2. Frequency Ranking Table
    const rankedPersons = [...persons].map((p) => {
      const count = personWinCounts[p.id] || 0;
      const pct = totalWins > 0 ? (count / totalWins) * 100 : 0;
      return { person: p, count, pct };
    });
    rankedPersons.sort((a, b) => b.count - a.count || a.person.name.localeCompare(b.person.name));

    const maxCount = Math.max(1, ...rankedPersons.map((r) => r.count));

    const rankRowsHtml = rankedPersons
      .map((item, idx) => {
        const barWidthPct = Math.min(100, Math.round((item.count / maxCount) * 100));
        const barColors = ['#FF758F', '#2EC4B6', '#3A86FF', '#9B5DE5', '#FB8500', '#06D6A0'];
        const barColor = barColors[idx % barColors.length];
        const genderBadge =
          item.person.gender === 'nu'
            ? `${icons.female} Nữ`
            : item.person.gender === 'nam'
            ? `${icons.male} Nam`
            : `${icons.genderNeutral} Khác`;

        return `
          <tr style="border-bottom: 1px solid rgba(107, 58, 91, 0.12);">
            <td style="padding: 8px 10px; font-weight: 800; color: #6B3A5B; text-align: center;">#${idx + 1}</td>
            <td style="padding: 8px 10px;">
              <div style="font-weight: 700; color: #4A154B;">${escapeHtml(item.person.name)}</div>
              <div style="font-size: 11px; opacity: 0.7;">${genderBadge} · Hệ số: ${item.person.weight}</div>
            </td>
            <td style="padding: 8px 10px; text-align: center; font-weight: 800; color: #2B1224;">
              ${item.count} <span style="font-size: 11px; font-weight: normal; opacity: 0.7;">(${item.pct.toFixed(1)}%)</span>
            </td>
            <td style="padding: 8px 10px; min-width: 140px;">
              <div style="background: rgba(107, 58, 91, 0.08); height: 14px; border-radius: 7px; overflow: hidden; position: relative;">
                <div style="background: ${barColor}; width: ${barWidthPct}%; height: 100%; border-radius: 7px; transition: width 0.3s ease;"></div>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    // 3. Round History Rows
    const historyRowsHtml =
      history.length === 0
        ? `<tr><td colspan="4" style="text-align: center; padding: 18px; color: #888;">Chưa có lượt bốc nào trong phiên này.</td></tr>`
        : [...history]
            .reverse()
            .slice(0, 15)
            .map((res: PickResult) => {
              const timeStr = res.timestamp ? new Date(res.timestamp).toLocaleTimeString('vi-VN') : '—';
              const winnerChips = res.chosen
                .map(
                  (w) =>
                    `<span style="display: inline-block; background: #FFE5EC; color: #6B3A5B; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 700; border: 1.5px solid #FF8FAB; margin: 2px 3px 2px 0;">${escapeHtml(
                      w.name
                    )}</span>`
                )
                .join('');
              return `
                <tr style="border-bottom: 1px solid rgba(107, 58, 91, 0.12);">
                  <td style="padding: 8px 10px; font-weight: 800; color: #6B3A5B; text-align: center;">Vòng ${res.round}</td>
                  <td style="padding: 8px 10px; font-size: 12px; font-weight: 600; color: #2EC4B6;">${escapeHtml(res.modeName || res.modeId)}</td>
                  <td style="padding: 8px 10px;">${winnerChips}</td>
                  <td style="padding: 8px 10px; font-size: 11px; opacity: 0.7; text-align: right;">${timeStr}</td>
                </tr>
              `;
            })
            .join('');

    // 4. Mode Pick Stats Rows
    const modeRowsHtml = modeStatsData.stats
      .map((s) => {
        const diffColor = Math.abs(s.diffPct) <= 3 ? '#2B9348' : '#E63946';
        const diffSign = s.diffPct > 0 ? `+${s.diffPct.toFixed(1)}%` : `${s.diffPct.toFixed(1)}%`;
        return `
          <tr style="border-bottom: 1px solid rgba(107, 58, 91, 0.12);">
            <td style="padding: 7px 10px; font-weight: 700; color: #4A154B;">${escapeHtml(s.name)}</td>
            <td style="padding: 7px 10px; text-align: center;">${s.weight}</td>
            <td style="padding: 7px 10px; text-align: center;">${s.expectedPct.toFixed(1)}%</td>
            <td style="padding: 7px 10px; text-align: center;"><strong>${s.actualCount}</strong> (${s.actualPct.toFixed(1)}%)</td>
            <td style="padding: 7px 10px; text-align: center; color: ${diffColor}; font-weight: 700;">${diffSign}</td>
          </tr>
        `;
      })
      .join('');

    // 5. Simulation Section HTML
    let simBlockHtml = '';
    if (this.simResults && this.simSummary) {
      const maxSimCount = Math.max(1, ...this.simResults.map((r) => r.count));
      const simBarsHtml = this.simResults
        .map((r) => {
          const barH = Math.max(6, Math.round((r.count / maxSimCount) * 70));
          const safeName = escapeHtml(r.person.name);
          return `
            <div class="pick-stats-sim-col" title="${safeName}: ${r.count} lần (${r.pct.toFixed(1)}%)">
              <span class="pick-stats-sim-count">${r.count}</span>
              <div class="pick-stats-sim-track">
                <div class="pick-stats-sim-bar" style="height: ${barH}px;"></div>
              </div>
              <span class="pick-stats-sim-label" title="${safeName}">${safeName}</span>
            </div>
          `;
        })
        .join('');

      simBlockHtml = `
        <div style="margin-top: 14px; padding: 14px; background: #FFFFFF; border: 2px dashed #2EC4B6; border-radius: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; gap: 8px; flex-wrap: wrap;">
            <div style="font-size: 13px; font-weight: 800; color: #2EC4B6; display: inline-flex; align-items: center; gap: 6px;">${icons.chartBar} <span>KẾT QUẢ MÔ PHỎNG 1.000 LƯỢT RNG</span></div>
            <div style="font-size: 12px; color: ${this.simSummary.isFair ? '#2B9348' : '#E63946'}; font-weight: 700; background: ${this.simSummary.isFair ? '#D8F3DC' : '#FFE3E3'}; padding: 3px 8px; border-radius: 8px; display: inline-flex; align-items: center; gap: 5px;">
              ${this.simSummary.isFair ? `${icons.checkCircle} <span>Phân Phối Chuẩn & Công Bằng</span>` : `${icons.alert} <span>Phân Phối Lệch Trọng Số</span>`}
            </div>
          </div>
          <div style="font-size: 12px; color: #666; margin-bottom: 10px;">
            Trung bình: <strong>${this.simSummary.mean.toFixed(1)}</strong> lượt/người · Độ lệch chuẩn: <strong>${this.simSummary.stdDev.toFixed(2)}</strong>
          </div>
          <div class="pick-stats-sim-chart">
            ${simBarsHtml}
          </div>
        </div>
      `;
    }

    this.backdrop.innerHTML = `
      <div class="modal" style="
        max-width: 720px;
        width: 94vw;
        max-height: 88vh;
        overflow-y: auto;
        padding: 22px;
        background: #FFF7F2;
        border: 3px solid #6B3A5B;
        border-radius: 24px;
        box-shadow: 0 16px 40px rgba(0,0,0,0.35);
        font-family: inherit;
        box-sizing: border-box;
      ">
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 2px solid rgba(107, 58, 91, 0.15); padding-bottom: 12px;">
          <h2 style="margin: 0; font-size: 20px; font-weight: 900; color: #4A154B; display: flex; align-items: center; gap: 10px;">
            ${icons.chartBar} <span>Thống Kê Bốc Thăm & Kiểm Định RNG</span>
          </h2>
          <button id="btn-close-pick-stats" aria-label="Đóng" style="
            background: #FFE5EC;
            border: 2px solid #6B3A5B;
            border-radius: 50%;
            width: 32px;
            height: 32px;
            font-size: 16px;
            font-weight: 800;
            cursor: pointer;
            color: #6B3A5B;
            display: flex;
            align-items: center;
            justify-content: center;
          ">${icons.close}</button>
        </div>

        <!-- 4 KPI Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; margin-bottom: 18px;">
          <div style="background: #FFFFFF; border: 2.2px solid #6B3A5B; border-radius: 14px; padding: 12px 10px; text-align: center; box-shadow: 0 3px 0 #6B3A5B;">
            <div style="font-size: 11px; font-weight: 800; color: #888; text-transform: uppercase;">Tổng lượt bốc</div>
            <div style="font-size: 24px; font-weight: 900; color: #FF758F; margin-top: 4px;">${totalRounds}</div>
          </div>
          <div style="background: #FFFFFF; border: 2.2px solid #6B3A5B; border-radius: 14px; padding: 12px 10px; text-align: center; box-shadow: 0 3px 0 #6B3A5B;">
            <div style="font-size: 11px; font-weight: 800; color: #888; text-transform: uppercase;">Tổng người trúng</div>
            <div style="font-size: 24px; font-weight: 900; color: #3A86FF; margin-top: 4px;">${totalWins}</div>
          </div>
          <div style="background: #FFFFFF; border: 2.2px solid #6B3A5B; border-radius: 14px; padding: 12px 10px; text-align: center; box-shadow: 0 3px 0 #6B3A5B;">
            <div style="font-size: 11px; font-weight: 800; color: #888; text-transform: uppercase;">Tỷ lệ trúng TB</div>
            <div style="font-size: 24px; font-weight: 900; color: #2EC4B6; margin-top: 4px;">${avgWinRate}%</div>
          </div>
          <div style="background: #FFFFFF; border: 2.2px solid #6B3A5B; border-radius: 14px; padding: 12px 10px; text-align: center; box-shadow: 0 3px 0 #6B3A5B;">
            <div style="font-size: 11px; font-weight: 800; color: #888; text-transform: uppercase;">Độ lệch chuẩn RNG</div>
            <div style="font-size: 24px; font-weight: 900; color: #9B5DE5; margin-top: 4px;">${stdDev}</div>
          </div>
        </div>

        <!-- Simulation Tool Button -->
        <div style="display: flex; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 18px; background: #FFF0EA; border: 2px solid #FF8FAB; border-radius: 16px; padding: 12px 16px;">
          <div>
            <div style="font-weight: 800; font-size: 13px; color: #6B3A5B;">Kiểm Định Tính Ngẫu Nhiên (RNG Fairness)</div>
            <div style="font-size: 11px; color: #777;">Chạy 1.000 lượt bốc ảo trong bộ nhớ để xem đồ thị phân phối</div>
          </div>
          <button id="btn-run-simulation" style="
            background: #98E4D6;
            border: 2px solid #6B3A5B;
            border-radius: 12px;
            padding: 8px 14px;
            font-size: 12px;
            font-weight: 800;
            color: #2B1224;
            cursor: pointer;
            box-shadow: 0 2px 0 #6B3A5B;
            white-space: nowrap;
          ">
            Chạy mô phỏng 1.000 lượt
          </button>
        </div>

        ${simBlockHtml}

        <!-- Frequency Ranking Section -->
        <div style="margin-top: 16px; margin-bottom: 20px;">
          <h3 style="margin: 0 0 10px 0; font-size: 15px; font-weight: 900; color: #4A154B; display: flex; align-items: center; gap: 8px;">
            ${icons.trophy} <span>Bảng Xếp Hạng Tần Suất Trúng</span>
          </h3>
          <div style="max-height: 220px; overflow-y: auto; border: 2px solid rgba(107, 58, 91, 0.18); border-radius: 14px; background: #FFFFFF;">
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <thead style="position: sticky; top: 0; background: #FFF7F2; border-bottom: 2px solid #6B3A5B; z-index: 2;">
                <tr>
                  <th style="padding: 8px; width: 44px; text-align: center;">Hạng</th>
                  <th style="padding: 8px; text-align: left;">Thành viên</th>
                  <th style="padding: 8px; text-align: center; width: 90px;">Số lần</th>
                  <th style="padding: 8px; text-align: left;">Biểu đồ</th>
                </tr>
              </thead>
              <tbody>
                ${rankRowsHtml}
              </tbody>
            </table>
          </div>
        </div>

        <!-- History of Rounds Section -->
        <div style="margin-bottom: 20px;">
          <h3 style="margin: 0 0 10px 0; font-size: 15px; font-weight: 900; color: #4A154B; display: flex; align-items: center; gap: 8px;">
            ${icons.history} <span>Lịch Sử Vòng Bốc (15 vòng gần nhất)</span>
          </h3>
          <div style="max-height: 180px; overflow-y: auto; border: 2px solid rgba(107, 58, 91, 0.18); border-radius: 14px; background: #FFFFFF;">
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <thead style="position: sticky; top: 0; background: #FFF7F2; border-bottom: 2px solid #6B3A5B; z-index: 2;">
                <tr>
                  <th style="padding: 8px; width: 70px; text-align: center;">Vòng</th>
                  <th style="padding: 8px; text-align: left; width: 110px;">Chế độ</th>
                  <th style="padding: 8px; text-align: left;">Người trúng</th>
                  <th style="padding: 8px; text-align: right; width: 80px;">Thời gian</th>
                </tr>
              </thead>
              <tbody>
                ${historyRowsHtml}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Mode Pick Stats Section -->
        <div style="margin-bottom: 20px;">
          <h3 style="margin: 0 0 10px 0; font-size: 14px; font-weight: 800; color: #6B3A5B; display: flex; align-items: center; gap: 6px;">
            ${icons.sliders} <span>Phân Phối Các Chế Độ Hoạt Cảnh</span>
          </h3>
          <div style="max-height: 150px; overflow-y: auto; border: 2px solid rgba(107, 58, 91, 0.15); border-radius: 14px; background: #FFFFFF;">
            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
              <thead style="position: sticky; top: 0; background: #FFF7F2; border-bottom: 2px solid #6B3A5B; z-index: 2;">
                <tr>
                  <th style="padding: 6px 10px; text-align: left;">Chế độ</th>
                  <th style="padding: 6px 10px; text-align: center;">Hệ số</th>
                  <th style="padding: 6px 10px; text-align: center;">Kỳ vọng</th>
                  <th style="padding: 6px 10px; text-align: center;">Thực tế</th>
                  <th style="padding: 6px 10px; text-align: center;">Độ lệch</th>
                </tr>
              </thead>
              <tbody>
                ${modeRowsHtml}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Action Footer -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 2px solid rgba(107, 58, 91, 0.15); padding-top: 14px;">
          <button id="btn-reset-all-pick-stats" style="
            padding: 8px 16px;
            border: 2px solid #6B3A5B;
            border-radius: 12px;
            background: #FFFFFF;
            color: #6B3A5B;
            font-weight: 800;
            font-size: 12px;
            cursor: pointer;
            box-shadow: 0 2px 0 #6B3A5B;
            display: inline-flex;
            align-items: center;
            gap: 6px;
          ">
            ${icons.trash} <span>Đặt lại thống kê</span>
          </button>
          <button id="btn-close-pick-stats-ok" style="
            padding: 8px 24px;
            border: 2.2px solid #6B3A5B;
            border-radius: 12px;
            background: #FF8FAB;
            color: #4A154B;
            font-weight: 900;
            font-size: 13px;
            cursor: pointer;
            box-shadow: 0 3px 0 #6B3A5B;
          ">
            Đóng
          </button>
        </div>
      </div>
    `;

    // Bind event listeners
    const closeBtn = this.backdrop.querySelector('#btn-close-pick-stats') as HTMLElement | null;
    if (closeBtn) closeBtn.onclick = () => this.close();

    const closeOkBtn = this.backdrop.querySelector('#btn-close-pick-stats-ok') as HTMLElement | null;
    if (closeOkBtn) closeOkBtn.onclick = () => this.close();

    const resetBtn = this.backdrop.querySelector('#btn-reset-all-pick-stats') as HTMLElement | null;
    if (resetBtn) {
      resetBtn.onclick = () => {
        PickEngine.resetSessionPickStats();
        this.render();
      };
    }

    const simBtn = this.backdrop.querySelector('#btn-run-simulation') as HTMLElement | null;
    if (simBtn) {
      simBtn.onclick = () => this.runSimulation(1000);
    }
  }

  /**
   * Chạy mô phỏng 1.000 lượt bốc ảo trong bộ nhớ bằng PickEngine.pick()
   */
  public runSimulation(rounds = 1000): void {
    const state = store.getState();
    const pool = state.persons.filter((p) => p.alive && p.weight > 0);
    if (pool.length === 0) return;

    const counts: Record<string, number> = {};
    for (const p of pool) {
      counts[p.id] = 0;
    }

    for (let r = 0; r < rounds; r++) {
      const res = PickEngine.pick(pool, 1);
      if (res.chosen && res.chosen.length > 0) {
        const winner = res.chosen[0]!;
        counts[winner.id] = (counts[winner.id] || 0) + 1;
      }
    }

    const results = pool.map((p) => ({
      person: p,
      count: counts[p.id] || 0,
      pct: ((counts[p.id] || 0) / rounds) * 100,
    }));

    const vals = Object.values(counts);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const variance = vals.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / vals.length;
    const stdDev = Math.sqrt(variance);

    this.simResults = results;
    this.simSummary = {
      total: rounds,
      mean,
      stdDev,
      isFair: stdDev <= Math.sqrt(rounds / pool.length) * 2.5,
    };

    this.render();
  }
}

export const pickStatsModal = new PickStatsModal();
