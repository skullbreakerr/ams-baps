import Swal from "sweetalert2/dist/sweetalert2.js";

class SwalService {
  defaultCustomClass = {
    confirmButton: "btn btn-primary",
    cancelButton: "btn btn-danger",
    denyButton: "btn btn-light",
  };

  showNotification(icon: "success" | "error" | "warning" | "info" | "question", title: string, html: string) {
    return Swal.fire({
      icon,
      title: `<strong style="font-size:25px;">${title}</strong>`,
      html: `<p style="font-size:16px; font-weight:bold; color:#646464;">${html}</p>`,
      confirmButtonText: "Ok, got it!",
      buttonsStyling: false,
      customClass: {
        confirmButton: "btn btn-primary fw-semibold px-10 py-2 rounded",
        popup: "px-4 py-4",
      },
      heightAuto: false,
    });
  }

  delete({
    title,
    html,
    text,
    confirmButtonText = "Yes, delete it!",
    cancelButtonText = "No, keep it",
    ...prop
  }: Record<string, any>) {
    return Swal.fire({
      title: `<span class="text-dark fw-bolder fs-2x">${title}</span>`,
      html,
      text,
      iconHtml:
        '<i class="ki-duotone ki-trash fs-3tx text-danger"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span></i>',
      iconColor: "#F1416C",
      showCancelButton: true,
      buttonsStyling: false,
      confirmButtonText,
      cancelButtonText,
      heightAuto: false,
      customClass: {
        confirmButton: "btn btn-danger",
        cancelButton: "btn btn-secondary",
      },
      ...prop,
    });
  }

  success({
    title,
    html,
    text,
    confirmButtonText = "Ok got it!",
    cancelButtonText = "Cancel",
    ...prop
  }: Record<string, any>) {
    return Swal.fire({
      icon: "success",
      title,
      html,
      text,
      showConfirmButton: true,
      confirmButtonText,
      cancelButtonText,
      buttonsStyling: false,
      customClass: {
        confirmButton: "btn btn-primary px-10",
        popup: "px-4 py-4",
      },
      heightAuto: false,
      ...prop,
    });
  }

  warning({
    title,
    text,
    html,
    confirmButtonText = "Ok got it!",
    ...prop
  }: Record<string, any>) {
    return Swal.fire({
      title,
      text,
      html,
      icon: "warning",
      iconColor: "#F1416C",
      showCancelButton: true,
      buttonsStyling: false,
      confirmButtonText,
      heightAuto: false,
      customClass: this.defaultCustomClass,
      ...prop,
    });
  }

  incompleteForm({
    title = "Incomplete Form",
    html,
    confirmButtonText = "Ok, got it!",
    ...prop
  }: Record<string, any>) {
    return Swal.fire({
      icon: "warning",
      title: `<strong style="font-size:25px;">${title}</strong>`,
      html: `<p style="font-size:16px; font-weight:bold; color:#646464;">${html}</p>`,
      confirmButtonText,
      buttonsStyling: false,
      customClass: {
        confirmButton: "btn btn-warning fw-semibold px-10 py-2 rounded",
        popup: "px-4 py-4",
      },
      heightAuto: false,
      ...prop,
    });
  }

  error({
    error,
    confirmButtonText = "Ok, got it!",
    ...prop
  }: Record<string, any>) {
    let errorMessage = "";
    if (typeof error === "string") {
      errorMessage = error;
    } else if (error?.response?.data?.errors) {
      const errors = error.response.data.errors;
      Object.keys(errors).forEach((key) => {
        errors[key].forEach((err: string) => {
          errorMessage += err + "\n";
        });
      });
    } else if (error?.message) {
      errorMessage = error.message;
    } else {
      errorMessage = "An unexpected error occurred.";
    }

    return Swal.fire({
      text: errorMessage,
      icon: "error",
      buttonsStyling: false,
      confirmButtonText,
      heightAuto: false,
      customClass: {
        confirmButton: "btn btn-primary",
      },
      ...prop,
    });
  }

  filterDateValidation({
    text = "Please select both start and end dates, or leave both empty.",
    confirmButtonText = "Ok, got it!",
    ...prop
  }: Record<string, any> = {}) {
    return Swal.fire({
      text,
      icon: "warning",
      buttonsStyling: false,
      confirmButtonText,
      heightAuto: false,
      customClass: {
        confirmButton: "btn btn-primary",
      },
      ...prop,
    });
  }
}

const swal = new SwalService();
export default swal;
