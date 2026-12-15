"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { servicePerformance, visitorsByKind, type VisitorKind } from "@/lib/admin/analytics";
import { sourceLabel } from "@/lib/admin/demoData";
import { fmtDay, fmtNumber, fmtPercent } from "@/lib/admin/format";
import { BarList, C, ChartFrame, TooltipBox } from "../charts";
import { CustomerDrawer } from "../CustomerDrawer";
import { useDashboard } from "../DashboardProvider";
import { DemoNotice } from "../DemoNotice";
import { KpiCards } from "../KpiCards";
import { TrafficCard, useTraffic } from "../blocks";
import { useExport } from "../useExport";
import { Button, Card, CardHeader, Segmented, Td, Th } from "../ui";

const PAGE = 20;

export function VisitorsPage() {
  const { data, range, service } = useDashboard();
  const traffic = useTraffic();
  const groups = useMemo(() => visitorsByKind(data, range, service), [data, range, service]);
  const services = useMemo(() => servicePerformance(data, range).sort((a, b) => b.pageViews - a.pageViews), [data, range]);
  const [kind, setKind] = useState<VisitorKind>("known");
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<string | null>(null);
  const group = groups[kind];
  const rows = group.rows.slice(0, shown);

  useExport("visitors", [...groups.known.rows, ...groups.anonymous.rows], [
    { header: "Type", value: (r) => (r.kind === "known" ? "Known" : "Anonymous") },
    { header: "Visitor", value: (r) => r.name },
    { header: "Email", value: (r) => r.email ?? "" },
    { header: "Visits", value: (r) => r.visits },
    { header: "First seen", value: (r) => fmtDay(r.firstSeen) },
    { header: "Last visit", value: (r) => fmtDay(r.lastVisit) },
    { header: "Main source", value: (r) => sourceLabel(r.source) },
    { header: "Inquiries", value: (r) => r.inquiries },
  ]);

  return (
    <div className="space-y-5">
      <DemoNotice />
      <KpiCards only={["visitors", "newVisitors", "returningVisitors"]} />
      <TrafficCard traffic={traffic} />

      <Card>
        <CardHeader
          title="Known and anonymous visitors"
          description={
            kind === "known"
              ? "Visitors who have identified themselves by sending an inquiry, so you have their name and email"
              : "Visitors who haven't identified themselves yet"
          }
          info="The site has no visitor accounts, so sending an inquiry is the closest thing to logging in. A visitor counts as known if they sent one on or before the end of the period; all their visits in the period are counted."
          action={
            <Segmented
              label="Visitor type"
              value={kind}
              onChange={(k) => {
                setKind(k);
                setShown(PAGE);
              }}
              options={[
                { id: "known", label: `Known (${fmtNumber(groups.known.visitors)})` },
                { id: "anonymous", label: `Anonymous (${fmtNumber(groups.anonymous.visitors)})` },
              ]}
            />
          }
        />
        <dl className="mt-4 grid grid-cols-2 gap-px border-y border-gray-100 bg-gray-100 sm:grid-cols-4">
          {[
            { label: "Visitors", value: fmtNumber(group.visitors) },
            { label: "Visits", value: fmtNumber(group.visits) },
            { label: "Visits per visitor", value: group.visitors ? (group.visits / group.visitors).toFixed(1) : "0" },
            { label: "Share of all visits", value: fmtPercent(group.share) },
          ].map((m) => (
            <div key={m.label} className="bg-white px-5 py-3">
              <dt className="text-[0.75rem] font-medium text-gray-500">{m.label}</dt>
              <dd className="mt-0.5 text-lg font-semibold tabular-nums text-gray-900">{m.value}</dd>
            </div>
          ))}
        </dl>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-gray-100 bg-gray-50/60">
              <tr>
                <Th>Visitor</Th>
                <Th align="right">Visits</Th>
                <Th>First seen</Th>
                <Th>Last visit</Th>
                <Th>Main source</Th>
                <Th align="right">Inquiries</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((r) => (
                <tr key={r.visitorId} className="hover:bg-gray-50/60">
                  <Td className="text-gray-900">
                    {r.customerId ? (
                      <button type="button" onClick={() => setOpen(r.customerId!)} className="text-left hover:text-teal-600">
                        <span className="block font-medium">{r.name}</span>
                        <span className="block text-[0.75rem] text-gray-500">{r.email}</span>
                      </button>
                    ) : (
                      <span className="font-medium">{r.name}</span>
                    )}
                  </Td>
                  <Td align="right">{fmtNumber(r.visits)}</Td>
                  <Td>{fmtDay(r.firstSeen)}</Td>
                  <Td>{fmtDay(r.lastVisit)}</Td>
                  <Td>{sourceLabel(r.source)}</Td>
                  <Td align="right">{fmtNumber(r.inquiries)}</Td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                    No {kind} visitors in this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-gray-100 px-5 py-3 text-[0.8rem] text-gray-500">
          <span>
            Showing {fmtNumber(rows.length)} of {fmtNumber(group.visitors)}
          </span>
          {shown < group.visitors && (
            <Button size="sm" onClick={() => setShown((n) => n + PAGE)}>
              Show more
            </Button>
          )}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="New vs returning visitors" description="Unique visitors per period" />
          <div className="px-5 pb-5 pt-4">
            <ChartFrame height={260} empty={traffic.series.every((d) => !d.total)}>
              <BarChart data={traffic.series} margin={{ top: 8, right: 4, bottom: 0, left: -12 }}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: C.axis }} tickLine={false} axisLine={false} minTickGap={20} />
                <YAxis tick={{ fontSize: 11, fill: C.axis }} tickLine={false} axisLine={false} width={44} />
                <Tooltip
                  cursor={{ fill: "rgb(16 86 101 / 0.05)" }}
                  content={(p) =>
                    p.active && p.payload?.length ? (
                      <TooltipBox
                        title={String(p.label)}
                        rows={[
                          { label: "New", value: fmtNumber(Number(p.payload[0].payload.newVisitors)), color: C.newVisitors },
                          { label: "Returning", value: fmtNumber(Number(p.payload[0].payload.returning)), color: C.returning },
                        ]}
                      />
                    ) : null
                  }
                />
                <Bar dataKey="newVisitors" stackId="v" fill={C.newVisitors} maxBarSize={28} isAnimationActive={false} />
                <Bar dataKey="returning" stackId="v" fill={C.returning} radius={[3, 3, 0, 0]} maxBarSize={28} isAnimationActive={false} />
              </BarChart>
            </ChartFrame>
            <div className="mt-3 flex gap-4 text-[0.75rem] text-gray-600">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm" style={{ background: C.newVisitors }} /> New</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm" style={{ background: C.returning }} /> Returning</span>
            </div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Most viewed services" description="Visits that viewed each service page" />
          <div className="px-5 pb-5 pt-4">
            <BarList color={C.ocean} rows={services.map((s) => ({ label: s.label, value: s.pageViews }))} />
          </div>
        </Card>
      </div>
      <CustomerDrawer customerId={open} onClose={() => setOpen(null)} />
    </div>
  );
}
