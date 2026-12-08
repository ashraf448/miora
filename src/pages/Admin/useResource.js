import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../zustand/AuthSlice";

export const idOf = (item) => item._id ?? item.id;

const errorMessage = (error) => error.response?.data?.message || "حدث خطأ، حاول مرة أخرى.";

const guarded = async (request, successMessage) => {
  try {
    await request();
    toast.success(successMessage);
    return true;
  } catch (error) {
    toast.error(errorMessage(error));
    return false;
  }
};

export const saveResource = (path, id, data) =>
  guarded(() => (id ? api.put(`/admin/${path}/${id}`, data) : api.post(`/admin/${path}`, data)), "تم الحفظ بنجاح");

function useFetched(url, initial) {
  const [data, setData] = useState(initial);
  const [isPending, setIsPending] = useState(!!url);

  useEffect(() => {
    if (!url) return;
    let active = true;
    api
      .get(url)
      .then((res) => active && setData(res.data))
      .catch((error) => toast.error(errorMessage(error)))
      .finally(() => active && setIsPending(false));
    return () => {
      active = false;
    };
  }, [url]);

  return { data, setData, isPending };
}

export function useResource(path) {
  const { data: items, setData: setItems, isPending } = useFetched(`/admin/${path}`, []);

  const remove = async (id) => {
    const done = await guarded(() => api.delete(`/admin/${path}/${id}`), "تم الحذف");
    if (done) setItems((current) => current.filter((item) => idOf(item) !== id));
  };

  const bulk = async ({ url, apply }) => {
    if (await guarded(() => api.put(url), "تم التحديث")) setItems((current) => current.map(apply));
  };

  return { items, isPending, remove, bulk };
}

export const useResourceItem = (path, id) => {
  const { data: item, isPending } = useFetched(id && `/admin/${path}/${id}`, null);
  return { item, isPending };
};

export const useStats = () => useFetched("/admin/stats", {});

export const useActivity = () => useFetched("/admin/activity", []);
