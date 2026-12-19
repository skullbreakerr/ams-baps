import moment from "moment";
import {
  getCurrentFinancialYearRange,
  getCurrentMonthRange,
  getPreviousFinancialYearRange,
} from "@/core/helpers/date";

export const Years = [
  new Date().getFullYear(),
  new Date().getFullYear() - 1,
  new Date().getFullYear() - 2,
  new Date().getFullYear() - 3,
  new Date().getFullYear() - 4,
  new Date().getFullYear() - 5,
  new Date().getFullYear() - 6,
];

export const Months = [
  { no: 0, name: "All Months" },
  { no: 1, name: "January" },
  { no: 2, name: "February" },
  { no: 3, name: "March" },
  { no: 4, name: "April" },
  { no: 5, name: "May" },
  { no: 6, name: "June" },
  { no: 7, name: "July" },
  { no: 8, name: "August" },
  { no: 9, name: "September" },
  { no: 10, name: "October" },
  { no: 11, name: "November" },
  { no: 12, name: "December" },
];

export const shortcutDateRanges: Array<{ text: string; value: [Date, Date] }> = [
  { text: "Running month", value: getCurrentMonthRange() },
  {
    text: "Current FY",
    value: [getCurrentFinancialYearRange().startDate.toDate(), new Date()],
  },
  {
    text: "Previous FY",
    value: [
      getPreviousFinancialYearRange().startDate.toDate(),
      getPreviousFinancialYearRange().endDate.toDate(),
    ],
  },
  {
    text: "Last 30 days",
    value: [moment().subtract(30, "days").toDate(), new Date()],
  },
  {
    text: "Last week",
    value: [moment().subtract(7, "days").toDate(), new Date()],
  },
  {
    text: "Last month",
    value: [moment().subtract(1, "months").toDate(), new Date()],
  },
  {
    text: "Last 3 months",
    value: [moment().subtract(3, "months").toDate(), new Date()],
  },
  {
    text: "Last 6 months",
    value: [moment().subtract(6, "months").toDate(), new Date()],
  },
];
