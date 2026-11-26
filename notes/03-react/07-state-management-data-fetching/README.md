# 07 — State Management & Data Fetching

## Important Topics
- Types of state: local UI, global client, server (cache), URL, form
- Context vs a state library
- Redux core concepts: store, actions, reducers, dispatch, selectors
- Redux Toolkit: `configureStore`, `createSlice`, `createAsyncThunk`, RTK Query
- Middleware: thunk, saga (overview)
- Zustand, Jotai, Recoil (atoms), MobX (overview)
- TanStack Query (React Query) and SWR
- Caching, stale-while-revalidate, invalidation
- Optimistic updates
- Avoiding request waterfalls

## Core Concepts
- Most "global state" is actually **server state** (data from APIs). Treat it as a **cache** with a data-fetching library instead of copying it into Redux.
- **Client state** (theme, modals, cart before checkout) is usually small: local state + Context or a light store is often enough.
- **Redux** keeps all state in one store; components dispatch actions; pure reducers compute the next state; selectors read slices of it.
- Libraries with **selectors** (Redux, Zustand) re-render a component only when the slice it selected changes, unlike plain Context.

---

## Interview Questions

### Q1. What kinds of state exist in a React app?
- **Local UI state:** toggles, inputs (`useState`).
- **Global client state:** theme, auth user, cart (Context, Zustand, Redux).
- **Server state:** data from APIs (TanStack Query, SWR, RTK Query).
- **URL state:** filters, page, tabs (search params).
- **Form state:** React Hook Form, Actions.

### Q2. What is Redux?
A predictable state container: a single **store**, state changed only by dispatching **actions** to pure **reducers**. Benefits: predictable updates, DevTools with time-travel, middleware. Downsides: boilerplate (much less with Redux Toolkit).

### Q3. Explain the Redux data flow.
UI dispatches an action `{ type: "todos/added", payload }` → middleware (optional) → reducer computes the new state → store notifies subscribers → components using `useSelector` re-render if their selected value changed.

### Q4. What is Redux Toolkit and why use it?
The official, recommended way to write Redux. `createSlice` generates action creators and reducers, uses **Immer** so you can write "mutating" code safely, and `configureStore` sets up DevTools and thunk by default.
```js
const todosSlice = createSlice({
  name: "todos",
  initialState: [],
  reducers: {
    added: (state, action) => { state.push(action.payload); }, // Immer makes this immutable
  },
});
export const { added } = todosSlice.actions;
const store = configureStore({ reducer: { todos: todosSlice.reducer } });
```

### Q5. How do components read and update Redux state?
```jsx
<Provider store={store}><App /></Provider>
const todos = useSelector(state => state.todos);
const dispatch = useDispatch();
dispatch(added({ id: 1, text: "Learn" }));
```

### Q6. What is middleware in Redux?
Code that runs between dispatching an action and the reducer: logging, async logic, analytics. Signature: `store => next => action => { ... next(action) }`.

### Q7. What are thunks? How does `createAsyncThunk` work?
A thunk is a function dispatched instead of an action, which can do async work and dispatch other actions.
```js
export const fetchUsers = createAsyncThunk("users/fetch", async () => (await fetch("/api/users")).json());
// in slice: extraReducers: b => b
//   .addCase(fetchUsers.pending, s => { s.loading = true; })
//   .addCase(fetchUsers.fulfilled, (s, a) => { s.loading = false; s.list = a.payload; })
```

### Q8. Redux Thunk vs Redux Saga?
Thunk: simple functions, easy to learn, enough for most async logic. Saga: generator-based, good for complex flows (cancellation, debouncing, races, background tasks), but more concepts and boilerplate. Today RTK Query or TanStack Query often replaces both for data fetching.

### Q9. What is RTK Query?
Redux Toolkit's data fetching and caching layer. You define endpoints and get auto-generated hooks with caching, deduplication, and tag-based invalidation.
```js
const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  endpoints: b => ({ getUsers: b.query({ query: () => "users" }) }),
});
const { data, isLoading } = api.useGetUsersQuery();
```

### Q10. What is TanStack Query (React Query)?
A library for **server state**: fetching, caching, background refetching, deduplication, retries, pagination, and mutations.
```jsx
const { data, isPending, error } = useQuery({ queryKey: ["user", id], queryFn: () => getUser(id) });
const mutation = useMutation({
  mutationFn: updateUser,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["user", id] }),
});
```

### Q11. What are `staleTime` and `gcTime` in TanStack Query?
`staleTime`: how long data is considered fresh (no refetch). Default 0. `gcTime` (formerly `cacheTime`): how long **unused** data stays in the cache before garbage collection. Default 5 minutes.

### Q12. What is Zustand?
A small, hook-based store with no providers and minimal boilerplate. Components subscribe with selectors and re-render only when the selected value changes.
```js
const useCart = create(set => ({
  items: [],
  add: item => set(s => ({ items: [...s.items, item] })),
}));
const count = useCart(s => s.items.length);
```

### Q13. Context vs Redux/Zustand?
Context is a **transport** mechanism, not a state manager: every consumer re-renders when the value changes, and there are no selectors, middleware, or DevTools. Use it for low-frequency values (theme, auth). Use a store for frequently updated, widely shared state.

### Q14. What are optimistic updates?
Update the UI immediately as if the server request succeeded, then roll back on error. In TanStack Query: `onMutate` (snapshot + set new data), `onError` (restore snapshot), `onSettled` (invalidate). In React 19: `useOptimistic`.

### Q15. What is a request waterfall and how do you avoid it?
Sequential requests where a child only starts fetching after its parent rendered with data, which adds latency at each level. Avoid by fetching in parallel (`Promise.all`, multiple `useQuery`), hoisting fetches to route loaders, prefetching, or using server components.

---

## More Important Interview Questions

### Q16. What are selectors and memoized selectors?
Functions that read/derive data from the store. `createSelector` (Reselect) memoizes derived values, so they only recompute when inputs change and return stable references (avoiding re-renders).

### Q17. Why must `useSelector` avoid returning new objects?
`useSelector(s => ({ a: s.a, b: s.b }))` returns a new object every time, so the component re-renders on **every** store update. Select primitives separately, use `shallowEqual`, or a memoized selector. (Same for Zustand: use `useShallow`.)

### Q18. What is Jotai / Recoil (atomic state)?
State is split into small **atoms**; components subscribe to individual atoms, and derived atoms compute from others. Fine-grained updates with little boilerplate. Recoil is archived; Jotai is the active option.

### Q19. What is MobX?
Observable-based state management: you mutate observable state, and components wrapped in `observer` re-render automatically when the data they read changes. Less boilerplate, more "magic."

### Q20. Should you store everything in Redux?
No. Keep local UI state local, server data in a query cache, form state in the form, and URL-shareable state in the URL. Put only truly global client state in the store.

### Q21. How do you persist state (e.g., across reloads)?
`localStorage`/`sessionStorage` with a custom hook, `redux-persist`, or Zustand's `persist` middleware. Never persist secrets or tokens in `localStorage` if you can use httpOnly cookies.

### Q22. SWR vs TanStack Query?
Both implement stale-while-revalidate caching. SWR is smaller and simpler. TanStack Query has more features: mutations API, devtools, infinite queries, fine-grained cache control, and support for frameworks beyond React.

### Q23. How do you handle pagination and infinite scroll?
Include the page/cursor in the query key (`["posts", page]`), use `placeholderData: keepPreviousData` to avoid flicker, or `useInfiniteQuery` with `getNextPageParam` plus an `IntersectionObserver` sentinel.

### Q24. How do you handle loading and error states consistently?
Use the library's status flags (`isPending`, `isError`), or Suspense + error boundaries for declarative loading/error UI. Show skeletons instead of spinners for content areas, and provide a retry action.

### Q25. How do you cancel requests?
Pass an `AbortController` signal to `fetch` and abort in effect cleanup. TanStack Query passes a `signal` to `queryFn` and aborts when the query becomes unused or a newer request replaces it.
