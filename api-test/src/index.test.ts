import { describe, test, expect, beforeAll } from "@jest/globals";
import env from "@configs/dotenv.config.js";
import axios from "axios";

const BACKEND_URI = env.BACKEND_URI;
const WS_URI = env.WS_URI;

describe("POST /users/signup", () => {
  test("should signup a user only once", async () => {
    const username = `user_${Date.now()}`;
    const response = await axios.post(`${BACKEND_URI}/users/signup`, {
      username,
      password: "123random",
      type: "user",
    });

    expect(response.status).toBe(200);

    const updatedResponse = await axios.post(`${BACKEND_URI}/users/signup`, {
      username,
      password: "123random",
      type: "user",
    });

    expect(updatedResponse.status).toBe(400);
  });

  test("should signup an admin only once", async () => {
    const username = `admin_${Date.now()}`;
    const response = await axios.post(`${BACKEND_URI}/users/signup`, {
      username,
      password: "123random",
      type: "admin",
    });

    expect(response.status).toBe(200);
    const updatedResponse = await axios.post(`${BACKEND_URI}/users/signup`, {
      username,
      password: "123random",
      type: "admin",
    });

    expect(updatedResponse.status).toBe(400);
  });

  test("should reject empty username", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signup`, {
      username: "",
      password: "123random",
      type: "user",
    });

    expect(response.status).toBe(400);
  });

  test("should reject missing username", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signup`, {
      password: "123random",
      type: "user",
    });

    expect(response.status).toBe(400);
  });

  test("should reject empty password", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signup`, {
      username: "alex",
      password: "",
      type: "user",
    });

    expect(response.status).toBe(400);
  });

  test("should reject missing password", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signup`, {
      username: "alex",
      type: "user",
    });

    expect(response.status).toBe(400);
  });

  test("should reject invalid user type", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signup`, {
      username: "alex",
      password: "123random",
      type: "superadmin",
    });

    expect(response.status).toBe(400);
  });

  test("should reject missing type", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signup`, {
      username: "alex",
      password: "123random",
    });

    expect(response.status).toBe(400);
  });
});

describe("POST /users/signin", () => {
  test("should signin with valid credentials", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username: `user_${Date.now()}`,
      password: "123random",
    });

    expect(response.status).toBe(200);
    expect(response.data.token).toBeDefined();
    expect(typeof response.data.token).toBe("string");
  });

  test("should reject invalid password", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username: `user_${Date.now()}`,
      password: "wrongPassword",
    });

    expect(response.status).toBe(403);
  });

  test("should reject invalid username", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username: "unknownuser",
      password: "123random",
    });

    expect(response.status).toBe(403);
  });

  test("should reject invalid username and password", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username: "random",
      password: "random",
    });

    expect(response.status).toBe(403);
  });

  test("should reject empty username", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username: "",
      password: "123random",
    });

    expect(response.status).toBe(403);
  });

  test("should reject missing username", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      password: "123random",
    });

    expect(response.status).toBe(403);
  });

  test("should reject null username", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username: null,
      password: "123random",
    });

    expect(response.status).toBe(403);
  });
});

describe("USER METADATA ENDPOINT", () => {
  let token: string = "";
  let avatarId: string = "";

  beforeAll(async () => {
    const username = `user_${Date.now()}`;
    const password = "123456";

    await axios.post(`${BACKEND_URI}/users/signup`, {
      username,
      password,
      type: "admin",
    });

    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username,
      password,
    });

    token = response.data.token;

    const avatarResponse = await axios.post(
      `${BACKEND_URI}/admin/avatar`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm3RFDZM21teuCMFYx_AROjt-AzUwDBROFww&s",
        name: "Timmy",
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    console.info(`AvatarResponse is ${avatarResponse.data.avatarId}`);

    avatarId = avatarResponse.data.avatarId;
  });

  test("user cant update their metadata with a wrong avatar id", async () => {
    const response = await axios.post(
      `${BACKEND_URI}/api/v1/users/metadata`,
      {
        avatarId: "123123123",
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
        },
      },
    );

    expect(response.status).toBe(400);
  });

  test("user can update their metadata with a right avatar id", async () => {
    const response = await axios.post(
      `${BACKEND_URI}/users/metadata`,
      {
        avatarId: "123123123",
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    expect(response.status).toBe(200);
  });

  test("user is not able to update their metadata if the auth header is not present", async () => {
    const response = await axios.post(`${BACKEND_URI}/users/metadata`, {
      avatarId,
    });

    expect(response.data).toBe(403);
  });
});

describe("USER AVATAR INFORMATION", () => {
  let avatarId: string = "";
  let token: string = "";
  let userId: string = "";

  beforeAll(async () => {
    const username = `user_${Date.now()}`;
    const password = "123456";

    await axios.post(`${BACKEND_URI}/users/signup`, {
      username,
      password,
      type: "admin",
    });

    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username,
      password,
    });

    token = response.data.token;

    const avatarResponse = await axios.post(
      `${BACKEND_URI}/admin/avatar`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm3RFDZM21teuCMFYx_AROjt-AzUwDBROFww&s",
        name: "Timmy",
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    console.info(`AvatarResponse is ${avatarResponse.data.avatarId}`);

    avatarId = avatarResponse.data.avatarId;
  });

  test("get back avatar information for a user", async () => {
    const response = await axios.get(
      `${BACKEND_URI}/users/metadata/bulk?ids=[${userId}]`,
    );
    expect(response.data.avatars.length).toBe(1);
    expect(response.data.avatars[0].userId).toBe(userId);
  });

  test("available avatars lists the recently created avatar", async () => {
    const response = await axios.get(`${BACKEND_URI}/avatars`);
    expect(response.data.avatars.length).not.toBe(0);
    const currentAvatar = response.data.avatars.find(
      (x: { id: string }) => x.id == avatarId,
    );
    expect(currentAvatar).toBeDefined();
  });
});

describe("SPACE INFORMATION", () => {
  let mapId: string = "";
  let elem1Id: string = "";
  let elem2Id: string = "";
  let adminToken: string = "";
  let adminId: string = "";
  let userToken: string = "";
  let userId: string = "";

  beforeAll(async () => {
    const username = `user_${Math.random()}`;
    const password = "123456";

    const signupResponse = await axios.post(`${BACKEND_URI}/users/signup`, {
      username,
      password,
      type: "admin",
    });

    adminId = signupResponse.data.userId;

    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username,
      password,
    });

    adminToken = response.data.token;

    const userSignupResponse = await axios.post(`${BACKEND_URI}/users/signup`, {
      username: username + "-user",
      password,
      type: "user",
    });

    userId = userSignupResponse.data.userId;

    const userSigninResponse = await axios.post(`${BACKEND_URI}/users/signin`, {
      username: username + "-user",
      password,
    });

    userToken = userSigninResponse.data.token;

    const element1Response = await axios.post(
      `${BACKEND_URI}/admin/element`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );

    const element2Response = await axios.post(
      `${BACKEND_URI}/admin/element`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );
    elem1Id = element1Response.data.id;
    elem2Id = element2Response.data.id;

    const mapResponse = await axios.post(
      `${BACKEND_URI}/admin/map`,
      {
        thumbnail: "https://thumbnail.com/a.png",
        dimensions: "100x200",
        name: "Test space",
        defaultElements: [
          {
            elementId: elem1Id,
            x: 20,
            y: 20,
          },
          {
            elementId: elem1Id,
            x: 18,
            y: 20,
          },
          {
            elementId: elem2Id,
            x: 19,
            y: 20,
          },
        ],
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );

    mapId = mapResponse.data.id;
  });

  test("user is able to create a space", async () => {
    const response = await axios.post(
      `${BACKEND_URI}/space`,
      {
        name: "Test",
        dimensions: "100x200",
        mapId: mapId,
      },
      {
        headers: {
          authorization: `Bearer ${userToken}`,
        },
      },
    );
    expect(response.status).toBe(200);
    expect(response.data.spaceId).toBeDefined();
  });

  test("user is able to create a space without mapId (empty space)", async () => {
    const response = await axios.post(
      `${BACKEND_URI}/space`,
      {
        name: "Test",
        dimensions: "100x200",
      },
      {
        headers: {
          authorization: `Bearer ${userToken}`,
        },
      },
    );
    expect(response.data.spaceId).toBeDefined();
  });

  test("user is not able to create a space without mapId and dimensions", async () => {
    const response = await axios.post(
      `${BACKEND_URI}/space`,
      {
        name: "Test",
      },
      {
        headers: {
          authorization: `Bearer ${userToken}`,
        },
      },
    );
    expect(response.status).toBe(400);
  });

  test("user is not able to delete a space that dosen't exists", async () => {
    const response = await axios.post(
      `${BACKEND_URI}/space/randomIdDosentExists`,
      {
        headers: {
          authorization: `Bearer ${userToken}`,
        },
      },
    );
    expect(response.status).toBe(400);
  });

  test("user is able to delete a space that does exist", async () => {
    const response = await axios.post(
      `${BACKEND_URI}/space`,
      {
        name: "Test",
        dimensions: "100x200",
      },
      {
        headers: {
          authorization: `Bearer ${userToken}`,
        },
      },
    );

    const deleteReponse = await axios.delete(
      `${BACKEND_URI}/space/${response.data.spaceId}`,
      {
        headers: {
          authorization: `Bearer ${userToken}`,
        },
      },
    );

    expect(deleteReponse.status).toBe(200);
  });

  test("user should not able to delete a space that is created by another user", async () => {
    const response = await axios.post(
      `${BACKEND_URI}/space`,
      {
        name: "Test",
        dimensions: "100x200",
      },
      {
        headers: {
          authorization: `Bearer ${userToken}`,
        },
      },
    );

    const deleteReponse = await axios.delete(
      `${BACKEND_URI}/space/${response.data.spaceId}`,
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );

    expect(deleteReponse.status).toBe(403);
  });

  test("admin has no spaces initially", async () => {
    const response = await axios.get(`${BACKEND_URI}/space/all`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });

    expect(response.data.spaces.length).toBe(0);
  });

  test("Admin has gets once space after", async () => {
    const spaceCreateReponse = await axios.post(
      `${BACKEND_URI}/space`,
      {
        name: "Test",
        dimensions: "100x200",
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );

    const response = await axios.get(`${BACKEND_URI}/space/all`, {
      headers: {
        authorization: `Bearer ${adminToken}`,
      },
    });
    const filteredSpace = response.data.spaces.find(
      (x: { id: string }) => x.id == spaceCreateReponse.data.spaceId,
    );
    expect(response.data.spaces.length).toBe(1);
    expect(filteredSpace).toBeDefined();
  });
});

describe("ARENA ENDPOINTS", () => {
  let mapId: string = "";
  let elem1Id: string = "";
  let elem2Id: string = "";
  let adminToken: string = "";
  let adminId: string = "";
  let userToken: string = "";
  let userId: string = "";
  let spaceId: string = "";

  beforeAll(async () => {
    const username = `user_${Math.random()}`;
    const password = "123456";

    const signupResponse = await axios.post(`${BACKEND_URI}/users/signup`, {
      username,
      password,
      type: "admin",
    });

    adminId = signupResponse.data.userId;

    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username,
      password,
    });

    adminToken = response.data.token;

    const userSignupResponse = await axios.post(`${BACKEND_URI}/users/signup`, {
      username: username + "-user",
      password,
      type: "user",
    });

    userId = userSignupResponse.data.userId;

    const userSigninResponse = await axios.post(`${BACKEND_URI}/users/signin`, {
      username: username + "-user",
      password,
    });

    userToken = userSigninResponse.data.token;

    const element1Response = await axios.post(
      `${BACKEND_URI}/admin/element`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );

    const element2Response = await axios.post(
      `${BACKEND_URI}/admin/element`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );
    elem1Id = element1Response.data.id;
    elem2Id = element2Response.data.id;

    const mapResponse = await axios.post(
      `${BACKEND_URI}/admin/map`,
      {
        thumbnail: "https://thumbnail.com/a.png",
        dimensions: "100x200",
        name: "Test space",
        defaultElements: [
          {
            elementId: elem1Id,
            x: 20,
            y: 20,
          },
          {
            elementId: elem1Id,
            x: 18,
            y: 20,
          },
          {
            elementId: elem2Id,
            x: 19,
            y: 20,
          },
        ],
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );

    mapId = mapResponse.data.id;

    const spaceResponse = await axios.post(
      `${BACKEND_URI}/space`,
      {
        name: "Test",
        dimensions: "100x200",
        mapId,
      },
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      },
    );

    spaceId = spaceResponse.data.spaceId;
  });

  test("incorrect sapceId returns a 400", async () => {
    const response = await axios.get(`${BACKEND_URI}/space/233434sakfg`, {
      headers: {
        Authorization: `Bearer ${userToken}`,
      },
    });

    expect(response.status).toBe(400);
  });

  test("correct spaceId returns all the elements", async () => {
    const response = await axios.get(`${BACKEND_URI}/space/${spaceId}`, {
      headers: {
        Authorization: `Bearer ${userToken}`,
      },
    });

    expect(response.data.dimensions).toBe("100x200");
    expect(response.data.elements.length).toBe(3);
  });

  test("delete endpoint is able to delete an element", async () => {
    const response = await axios.get(`${BACKEND_URI}/space/${spaceId}`, {
      headers: {
        Authorization: `Bearer ${userToken}`,
      },
    });

    await axios.delete(`${BACKEND_URI}/space/element`, {
      data: {
        id: response.data.element[0].id,
      },
      headers: {
        Authorization: `Bearer ${userToken}`,
      },
    });

    const response3 = await axios.get(`${BACKEND_URI}/space/${spaceId}`, {
      headers: {
        Authorization: `Bearer ${userToken}`,
      },
    });

    expect(response3.data.elements.length).toBe(2);
  });

  test("adding an element fails if the element lies outside the dimensions", async () => {
    const response = await axios.post(
      `${BACKEND_URI}/space/element`,
      {
        elementId: elem1Id,
        spaceId,
        x: 10000,
        y: 210000,
      },
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      },
    );

    expect(response.status).toBe(400);
  });

  test("adding an element", async () => {
    await axios.post(
      `${BACKEND_URI}/space/element`,
      {
        elementId: elem1Id,
        spaceId,
        x: 50,
        y: 20,
      },
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      },
    );

    const response = await axios.get(`${BACKEND_URI}/space/${spaceId}`, {
      headers: {
        Authorization: `Bearer ${userToken}`,
      },
    });

    expect(response.data.elements.length).toBe(3);
  });
});

describe("ADMIN ENDPOINTS", () => {
  let adminToken: string = "";
  let adminId: string = "";
  let userToken: string = "";
  let userId: string = "";

  beforeAll(async () => {
    const username = `user_${Date.now()}`;
    const password = "123456";

    const signupResponse = await axios.post(`${BACKEND_URI}/users/signup`, {
      username,
      password,
      type: "admin",
    });

    adminId = signupResponse.data.userId;

    const response = await axios.post(`${BACKEND_URI}/users/signin`, {
      username,
      password,
    });

    adminToken = response.data.token;

    const userSignupResponse = await axios.post(`${BACKEND_URI}/users/signup`, {
      username: username + "-user",
      password,
      type: "user",
    });

    userId = userSignupResponse.data.userId;

    const userSigninResponse = await axios.post(`${BACKEND_URI}/users/signin`, {
      username: username + "-user",
      password,
    });

    userToken = userSigninResponse.data.token;
  });

  test("user is not able to hit admin endpoints", async () => {
    const elemResponse = await axios.post(
      `${BACKEND_URI}/admin/element`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      },
    );

    expect(elemResponse.status).toBe(403);

    const mapResponse = await axios.post(
      `${BACKEND_URI}/admin/map`,
      {
        thumbnail: "https://thumbnail.com/a.png",
        dimensions: "100x200",
        name: "test space",
        defaultElements: [],
      },
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      },
    );

    expect(mapResponse.status).toBe(403);

    const avatarResponse = await axios.post(
      `${BACKEND_URI}/admin/avatar`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm3RFDZM21teuCMFYx_AROjt-AzUwDBROFww&s",
        name: "Timmy",
      },
      {
        headers: {
          authorization: `Bearer ${userToken}`,
        },
      },
    );

    expect(avatarResponse.status).toBe(403);

    const updateElementResponse = await axios.put(
      `${BACKEND_URI}/admin/element/123`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm3RFDZM21teuCMFYx_AROjt-AzUwDBROFww&s",
      },
      {
        headers: {
          authorization: `Bearer ${userToken}`,
        },
      },
    );

    expect(updateElementResponse.status).toBe(403);
  });

  test("user is able to hit admin endpoints", async () => {
    const elemResponse = await axios.post(
      `${BACKEND_URI}/admin/element`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      },
    );

    expect(elemResponse.status).toBe(200);

    const mapResponse = await axios.post(
      `${BACKEND_URI}/admin/map`,
      {
        thumbnail: "https://thumbnail.com/a.png",
        dimensions: "100x200",
        name: "test space",
        defaultElements: [],
      },
      {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      },
    );

    expect(mapResponse.status).toBe(200);

    const avatarResponse = await axios.post(
      `${BACKEND_URI}/admin/avatar`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm3RFDZM21teuCMFYx_AROjt-AzUwDBROFww&s",
        name: "Timmy",
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );

    expect(avatarResponse.status).toBe(200);
  });

  test("admin is able to update the image url for an element", async () => {
    const elemResponse = await axios.post(
      `${BACKEND_URI}/admin/element`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      },
    );

    const updateResponse = await axios.put(
      `${BACKEND_URI}/admin/element/${elemResponse.data.id}`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm3RFDZM21teuCMFYx_AROjt-AzUwDBROFww&s",
      },
      {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      },
    );

    expect(updateResponse.status).toBe(200);
  });
});

describe("WEBSOCKET TESTS", () => {
  let adminToken: string = "";
  let adminUserId: string = "";
  let userToken: string = "";
  let adminId: string = "";
  let userId: string = "";
  let mapId: string = "";
  let elem1Id: string = "";
  let elem2Id: string = "";
  let spaceId: string = "";
  let ws1: WebSocket;
  let ws2: WebSocket;
  let ws1Messages: any[] = [];
  let ws2Messages: any[] = [];
  let userX: number;
  let userY: number;
  let adminX: number;
  let adminY: number;

  function waitForAndPopLatestMessage(messageArr: any[]) {
    return new Promise((resolve) => {
      if (messageArr.length > 0) {
        resolve(messageArr.shift());
      } else {
        let interval = setInterval(() => {
          if (messageArr.length > 0) {
            resolve(messageArr.shift());
            clearInterval(interval);
          }
        }, 100);
      }
    });
  }

  async function HTTP() {
    const username = `user_${Date.now()}`;
    const password = "123456";
    const adminSignupResponse = await axios.post(
      `${BACKEND_URI}/users/signup`,
      {
        username,
        password,
        type: "admin",
      },
    );

    const adminSigninResponse = await axios.post(
      `${BACKEND_URI}/users/signin`,
      {
        username,
        password,
      },
    );

    adminUserId = adminSignupResponse.data.userId;
    adminToken = adminSigninResponse.data.token;

    const userSignupResponse = await axios.post(`${BACKEND_URI}/users/signup`, {
      username: username + `-user`,
      password,
      type: "user",
    });
    const userSigninResponse = await axios.post(`${BACKEND_URI}/users/signin`, {
      username: username + `-user`,
      password,
    });
    userId = userSignupResponse.data.userId;
    userToken = userSigninResponse.data.token;

    const element1Response = await axios.post(
      `${BACKEND_URI}/admin/element`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );

    const element2Response = await axios.post(
      `${BACKEND_URI}/admin/element`,
      {
        imageUrl:
          "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
        width: 1,
        height: 1,
        static: true,
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );
    elem1Id = element1Response.data.id;
    elem2Id = element2Response.data.id;

    const mapResponse = await axios.post(
      `${BACKEND_URI}/admin/map`,
      {
        thumbnail: "https://thumbnail.com/a.png",
        dimensions: "100x200",
        name: "Defaul space",
        defaultElements: [
          {
            elementId: elem1Id,
            x: 20,
            y: 20,
          },
          {
            elementId: elem1Id,
            x: 18,
            y: 20,
          },
          {
            elementId: elem2Id,
            x: 19,
            y: 20,
          },
        ],
      },
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
      },
    );
    mapId = mapResponse.data.id;

    const spaceResponse = await axios.post(
      `${BACKEND_URI}/space`,
      {
        name: "Test",
        dimensions: "100x200",
        mapId: mapId,
      },
      {
        headers: {
          authorization: `Bearer ${userToken}`,
        },
      },
    );

    spaceId = spaceResponse.data.spaceId;
  }

  async function WS() {
    ws1 = new WebSocket(WS_URI);

    ws1.onmessage = (event) => {
      ws1Messages.push(JSON.parse(event.data));
    };

    await new Promise((resolve) => {
      ws1.onopen = resolve;
    });

    ws2 = new WebSocket(WS_URI);

    ws2.onmessage = (event) => {
      ws2Messages.push(JSON.parse(event.data));
    };

    await new Promise((resolve) => {
      ws2.onopen = resolve;
    });
  }

  beforeAll(async () => {
    await HTTP();
    await WS();
  });

  test("get back acknowledgement for joining the space", async () => {
    ws1.send(
      JSON.stringify({
        type: "join",
        payload: {
          spaceId,
          token: adminToken,
        },
      }),
    );

    const message1: any = await waitForAndPopLatestMessage(ws1Messages);

    ws2.send(
      JSON.stringify({
        type: "join",
        payload: {
          spaceId,
          token: userToken,
        },
      }),
    );

    const message2: any = await waitForAndPopLatestMessage(ws2Messages);
    const message3: any = await waitForAndPopLatestMessage(ws1Messages);

    expect(message1.type).toBe("space-joined");
    expect(message2.type).toBe("space-joined");
    expect(message1.payload.users.length).toBe(0);
    expect(message2.payload.users.length).toBe(1);
    expect(message3.type).toBe("user-joined");
    expect(message3.payload.x).toBe(message2.payload.spawn.x);
    expect(message3.payload.y).toBe(message2.payload.spawn.y);
    expect(message3.payload.userId).toBe(userId);

    adminX = message1.payload.spawn.x;
    adminY = message1.payload.spawn.y;

    userX = message2.payload.spawn.x;
    userY = message2.payload.spawn.y;
  });

  test("user should not be able to move across the boundary of the wall", async () => {
    ws1.send(
      JSON.stringify({
        type: "move",
        payload: {
          x: 1000000,
          y: 10000,
        },
      }),
    );

    const message: any = await waitForAndPopLatestMessage(ws1Messages);

    expect(message.type).toBe("movement-rejected");
    expect(message.payload.x).toBe(adminX);
    expect(message.payload.y).toBe(adminY);
  });

  test("user should not be able to move two blocks at the same time", async () => {
    ws1.send(
      JSON.stringify({
        type: "move",
        payload: {
          x: adminX + 2,
          y: adminY,
        },
      }),
    );

    const message: any = await waitForAndPopLatestMessage(ws1Messages);
    expect(message.type).toBe("movement-rejected");
    expect(message.payload.x).toBe(adminX);
    expect(message.payload.y).toBe(adminY);
  });

  test("correct movement should be broadcasted to the other sockets in the room", async () => {
    ws1.send(
      JSON.stringify({
        type: "move",
        payload: {
          x: adminX + 1,
          y: adminY,
          userId: adminId,
        },
      }),
    );

    const message: any = await waitForAndPopLatestMessage(ws2Messages);
    expect(message.type).toBe("movement");
    expect(message.payload.x).toBe(adminX + 1);
    expect(message.payload.y).toBe(adminY);
  });

  test("If a user leaves, the other user receives a leave event", async () => {
    ws1.close();
    const message: any = await waitForAndPopLatestMessage(ws2Messages);
    expect(message.type).toBe("user-left");
    expect(message.payload.userId).toBe(adminUserId);
  });
});
