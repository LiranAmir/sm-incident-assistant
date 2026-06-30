const generateSwagger = async (port: string | number) => {
  const { default: swaggerAutogen } = await import("swagger-autogen");

  const outputFile = "./swagger.json";
  const endpointsFiles = ["./app.ts"];

  const options = {
    host: `localhost:${port}`,
  };

  await swaggerAutogen()(outputFile, endpointsFiles, options);

  const { default: swaggerJson } = await import("./swagger.json", {
    assert: { type: "json" },
  });

  return swaggerJson;
};

export default generateSwagger;
