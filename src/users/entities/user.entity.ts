export class User {
  id: number;
  name: string;
  email: string;
  password: string; // disimpan dalam bentuk hash
  role: string;
  createdAt: Date;
}
