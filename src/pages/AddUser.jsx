import { Form, Formik } from "formik";
import { Button, TextField } from "@/components";
import { userSchema } from "@/schemas/userSchema";

export default function AddUser() {
  return (
    <section>
      <h2>Add user</h2>
      <Formik
        initialValues={{ name: "", email: "" }}
        validationSchema={userSchema}
        onSubmit={(values, { resetForm }) => {
          alert(`Added ${values.name} (${values.email})`);
          resetForm();
        }}
      >
        <Form>
          <TextField label="Name" name="name" />
          <TextField label="Email" name="email" />
          <Button label="Save" type="submit" />
        </Form>
      </Formik>
    </section>
  );
}