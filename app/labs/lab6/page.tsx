import Connection from './Connection';
import Todos from './Todos';
import Users from '@/app/(kambaz)/account/users/page';

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function Lab6() {
  return (
    <div id="wd-lab6">
      <h2>Lab 6</h2>
      <ul id="wd-lab6-links">
        <li><a id="wd-lab6-status-link" href={`${HTTP_SERVER}/lab6/status`}>Connection status</a></li>
        <li><a id="wd-lab6-todos-link" href={`${HTTP_SERVER}/lab6/todos`}>Todos API</a></li>
        <li><a id="wd-lab6-users-link" href={`${HTTP_SERVER}/api/users`}>Users API</a></li>
      </ul>
      <Connection />
      <Todos />
      <Users />
    </div>
  );
}