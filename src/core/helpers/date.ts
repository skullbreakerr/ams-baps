import moment from "moment";

export const formatDate = (
  dateString: string | Date = "",
  format = "DD-MM-YYYY"
): string => {
  if (!dateString) return "--";
  const isValidFormat = moment(dateString, "DD-MM-YYYY", true).isValid();
  return isValidFormat
    ? String(dateString)
    : moment(dateString).isValid()
      ? moment(dateString).format(format)
      : "--";
};

export const getMonthNameByDate = (
  dateString: string | Date = "",
  format = "MM"
): string => {
  return dateString && moment(dateString).isValid()
    ? moment(dateString).format(format)
    : "--";
};

export const getCurrentFinancialYearRange = () => {
  const now = moment();
  const currentYear = now.year();
  const month = now.month();

  const startYear = month < 3 ? currentYear - 1 : currentYear;
  const startDate = moment([startYear, 3, 1]);

  return { startDate, now };
};

export const getPreviousFinancialYearRange = () => {
  const now = moment();
  const currentYear = now.year();
  const month = now.month();
  let startYear: number;
  let endYear: number;

  if (month < 3) {
    startYear = currentYear - 2;
    endYear = currentYear - 1;
  } else {
    startYear = currentYear - 1;
    endYear = currentYear;
  }

  const startDate = moment([startYear, 3, 1]);
  const endDate = moment([endYear, 2, 31]);
  return { startDate, endDate };
};

export const getDateRangeByYearAndMonth = (
  month: number,
  year: number
): [string, string] | null => {
  if (!year) return null;

  let startDate: moment.Moment;
  let endDate: moment.Moment;

  if (month === 0) {
    startDate = moment(`${year}-01-01`).startOf("year");
    endDate = moment(`${year}-12-31`).endOf("year");
  } else {
    startDate = moment(`${year}-${month}`, "YYYY-M").startOf("month");
    endDate = moment(`${year}-${month}`, "YYYY-M").endOf("month");
  }

  return [startDate.format("YYYY-MM-DD"), endDate.format("YYYY-MM-DD")];
};

export const getCurrentDate = (format = "DD-MM-YYYY"): string => {
  return moment().format(format);
};

export const getCurrentMonthRange = (): [Date, Date] => {
  return [moment().startOf("month").toDate(), new Date()];
};
