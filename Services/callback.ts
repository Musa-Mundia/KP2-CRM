import { redirect } from "react-router";
import { commitSession, getSession } from "./session.server";
import { authenticator } from "./auth.server";

export async function loader({ request }: { request: Request }) {
  const session = await getSession(request.headers.get("Cookie"));
  let user = await authenticator.authenticate("cognito-auth",
  request);
  if (!user) {
    session.flash("error", "There was an error authenticating your request");
    return redirect("/", {
      headers: {
        "Set-Cookie": await commitSession(session),
      },
    });
  }

  session.set("user", user);

  return redirect("/dashboard", {
    headers: {
      "Set-Cookie": await commitSession(session),
    },
  });
}